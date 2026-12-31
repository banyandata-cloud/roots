import refractor, { type RefractorNode } from 'refractor/core';
import bash from 'refractor/lang/bash';
import css from 'refractor/lang/css';
import docker from 'refractor/lang/docker';
import hcl from 'refractor/lang/hcl';
import javascript from 'refractor/lang/javascript';
import json from 'refractor/lang/json';
import jsx from 'refractor/lang/jsx';
import markup from 'refractor/lang/markup';
import powershell from 'refractor/lang/powershell';
import python from 'refractor/lang/python';
import rego from 'refractor/lang/rego';
import sql from 'refractor/lang/sql';
import tsx from 'refractor/lang/tsx';
import typescript from 'refractor/lang/typescript';
import yaml from 'refractor/lang/yaml';

// Only these grammars are bundled (all of Prism is close to 300). Add a language here to support it.
[
	markup,
	css,
	javascript,
	bash,
	docker,
	hcl,
	json,
	jsx,
	powershell,
	python,
	rego,
	sql,
	typescript,
	tsx,
	yaml,
].forEach((syntax) => refractor.register(syntax));

export interface CodeToken {
	text: string;
	/** Prism token types from the outermost to the innermost, e.g. `['property']`. */
	types: string[];
}

export type CodeLine = CodeToken[];

const collectTokens = (nodes: RefractorNode[], parentTypes: string[], tokens: CodeToken[]) => {
	nodes.forEach((node) => {
		if (node.type === 'text') {
			tokens.push({ text: node.value, types: parentTypes });
			return;
		}
		const types = (node.properties.className ?? []).filter((name) => name !== 'token');
		collectTokens(node.children, [...parentTypes, ...types], tokens);
	});
	return tokens;
};

/** Splits code into lines of highlighted tokens; a token that spans lines is split as well. */
export const highlightLines = (code: string, language: string): CodeLine[] => {
	const name = language.toLowerCase();
	const tokens: CodeToken[] = refractor.registered(name)
		? collectTokens(refractor.highlight(code, name), [], [])
		: [{ text: code, types: [] }];

	const lines: CodeLine[] = [[]];
	tokens.forEach(({ text, types }) => {
		text.split(/\r?\n/).forEach((part, index) => {
			if (index > 0) lines.push([]);
			if (part) lines.at(-1)?.push({ text: part, types });
		});
	});
	return lines;
};
