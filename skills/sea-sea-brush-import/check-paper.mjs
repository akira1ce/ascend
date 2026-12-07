import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const [subject, slug, pageCount, answerKey] = process.argv.slice(2);
assert.match(subject ?? "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
assert.match(slug ?? "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
assert.match(pageCount ?? "", /^[1-9]\d*$/);
assert.match(answerKey ?? "", /^[ABCD]+$/);

const sharp = createRequire(resolve("package.json"))("sharp");
const prefix = `/sea-sea-brush/${subject}/${slug}/`;
const { groups } = JSON.parse(await readFile(`src/app/sea-sea-brush/papers/${subject}/${slug}.json`, "utf8"));
assert.ok(Array.isArray(groups) && groups.length, "试卷必须按材料分组");
const questions = groups.flatMap((group) => group.questions);
assert.equal(questions.length, answerKey.length);
const images = new Set();

function checkPages(sourcePages, context) {
	assert.ok(sourcePages?.length && sourcePages.every((page) => Number.isInteger(page) && page >= 1 && page <= Number(pageCount)), context);
	assert.deepEqual(
		sourcePages,
		[...new Set(sourcePages)].sort((left, right) => left - right),
		context
	);
}

async function checkBlocks(blocks, context) {
	assert.ok(Array.isArray(blocks) && blocks.length, context);
	for (const block of blocks) {
		if (block.type === "text") {
			assert.ok(block.text.trim(), context);
			continue;
		}
		assert.equal(block.type, "image", context);
		assert.ok(block.alt.trim() && block.src.startsWith(prefix), context);
		const filename = block.src.slice(prefix.length);
		assert.match(filename, /^[a-z0-9-]+\.webp$/, context);
		const { format, width, height } = await sharp(`public${block.src}`).metadata();
		assert.deepEqual([format, width, height], ["webp", block.width, block.height], `${context}: ${filename}`);
		images.add(filename);
	}
}

for (const [index, group] of groups.entries()) {
	const context = `${subject}/${slug} 第 ${index + 1} 组`;
	assert.ok(Array.isArray(group.questions) && group.questions.length, context);
	if (group.material) {
		checkPages(group.sourcePages, context);
		await checkBlocks(group.material, context);
	}
}

for (const [index, { number, sourcePages, material, prompt, options, answer }] of questions.entries()) {
	const context = `${subject}/${slug} 第 ${index + 1} 题`;
	assert.equal(number, index + 1, context);
	assert.equal(material, undefined, context);
	checkPages(sourcePages, context);
	assert.deepEqual(Object.keys(options).sort(), ["A", "B", "C", "D"], context);
	assert.equal(answer.correctOption, answerKey[index], context);
	for (const blocks of [prompt, ...Object.values(options), answer.content]) {
		await checkBlocks(blocks, context);
	}
}

const files = await readdir(`public${prefix}`).catch((error) => {
	if (error.code === "ENOENT" && !images.size) return [];
	throw error;
});
assert.deepEqual([...images].sort(), files.sort(), "裁图目录必须与试卷引用一致");
console.log(`${subject}/${slug}: ${questions.length} 题、${images.size} 张图，答案和图片校验通过。`);
