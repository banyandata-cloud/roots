import type { Meta, StoryObj } from '@storybook/react';
import { ThemedContainer } from '../helpers';
import CodeSnippet from './CodeSnippet';
import CodeSnippetDoc from './Story/CodeSnippetDoc';

const meta: Meta<typeof CodeSnippet> = {
	title: 'Components/v2/CodeSnippet',
	component: CodeSnippet,
	tags: ['autodocs'],
	parameters: {
		docs: {
			page: CodeSnippetDoc,
		},
		layout: 'padded',
	},
	decorators: [
		(Story) => (
			<ThemedContainer theme='light'>
				<Story />
			</ThemedContainer>
		),
	],
};

export default meta;

type Story = StoryObj<typeof CodeSnippet>;

const JSON_CODE = JSON.stringify(
	{ name: 'prod-cluster', nodes: 12, encrypted: true, owner: null, tags: ['aws', 'critical'] },
	null,
	2
);

const YAML_CODE = `apiVersion: v1
kind: Pod
metadata:
  name: web # the public site
spec:
  replicas: 3`;

export const Json: Story = {
	args: { code: JSON_CODE, copy: true },
};

export const LineNumbers: Story = {
	args: { code: YAML_CODE, language: 'yaml', copy: true, showLineNumbers: true },
};

export const Shell: Story = {
	args: { code: 'export AWS_REGION="us-east-1"', language: 'shell', copy: true },
};

export const Hcl: Story = {
	args: {
		code: 'resource "aws_s3_bucket" "logs" {\n  bucket = "audit-logs"\n  force_destroy = false\n}',
		language: 'hcl',
		copy: true,
	},
};
