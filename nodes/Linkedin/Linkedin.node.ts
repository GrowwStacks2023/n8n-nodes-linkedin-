import {
	INodeType,
	INodeTypeDescription,
	IExecuteFunctions,
} from 'n8n-workflow';
import { IDataObject } from 'n8n-workflow';

export class Linkedin implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'LinkedIn Test',
		name: 'linkedin',
		icon: 'file:Linkedinimage.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with LinkedIn API using w_member_social scope',
		defaults: { name: 'LinkedIn' },
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'linkedInOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Post', value: 'post' },
					{ name: 'Comment', value: 'comment' },
				],
				default: 'post',
			},

			// POST OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: { show: { resource: ['post'] } },
				options: [
					{
						name: 'Create Post',
						value: 'createPost',
						action: 'Create a new LinkedIn post',
					},
				],
				default: 'createPost',
			},
			{
				displayName: 'Post Text',
				name: 'postText',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['post'], operation: ['createPost'] } },
				default: '',
				placeholder: 'This is a post created via LinkedIn API!',
				description: 'The text content of your post',
			},

			// COMMENT OPERATIONS
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: { show: { resource: ['comment'] } },
				options: [
					{
						name: 'Add Comment to Post',
						value: 'addComment',
						action: 'Add a comment to a LinkedIn post',
					},
					{
						name: 'Get Comments by Post ID',
						value: 'getComments',
						action: 'Get comments from a LinkedIn post',
					},
					{
						name: 'Reply to Comment',
						value: 'replyComment',
						action: 'Reply to an existing LinkedIn comment',
					},
					{
						name: 'Get Replies of Comment',
						value: 'getReplies',
						action: 'Get replies of a LinkedIn comment',
					},
				],
				default: 'addComment',
			},
			{
				displayName: 'Post URN',
				name: 'postUrn',
				type: 'string',
				required: true,
				displayOptions: {
					show: { resource: ['comment'], operation: ['addComment', 'getComments'] },
				},
				default: '',
				placeholder: 'urn:li:share:1234567890',
				description: 'The URN of the LinkedIn post (e.g., urn:li:share:...)',
			},
			{
				displayName: 'Comment Text',
				name: 'commentText',
				type: 'string',
				required: true,
				displayOptions: {
					show: { resource: ['comment'], operation: ['addComment'] },
				},
				default: '',
				placeholder: 'This is my comment via API',
				description: 'The text of the comment to post',
			},
			{
				displayName: 'Comments Count',
				name: 'count',
				type: 'number',
				required: false,
				displayOptions: { show: { resource: ['comment'], operation: ['getComments', 'getReplies'] } },
				default: 10,
				description: 'Number of comments/replies to fetch',
			},
			{
				displayName: 'Parent Comment URN',
				name: 'parentCommentUrn',
				type: 'string',
				required: true,
				displayOptions: {
					show: { resource: ['comment'], operation: ['replyComment', 'getReplies'] },
				},
				default: '',
				placeholder: 'urn:li:comment:(urn:li:activity:POSTID,COMMENTID)',
				description: 'The URN of the parent comment (for replies)',
			},
			{
				displayName: 'Reply Text',
				name: 'replyText',
				type: 'string',
				required: true,
				displayOptions: {
					show: { resource: ['comment'], operation: ['replyComment'] },
				},
				default: '',
				placeholder: 'This is my reply via API',
				description: 'The text of the reply comment',
			},
		],
	};

	async execute(this: IExecuteFunctions) {
		const items = this.getInputData();
		const returnData: IDataObject[] = [];

		// Get authenticated user's URN
		const meResponse = await this.helpers.requestOAuth2.call(
			this,
			'linkedInOAuth2Api',
			{
				method: 'GET',
				url: 'https://api.linkedin.com/v2/me',
				headers: { 'LinkedIn-Version': '202501' },
				json: true,
			}
		);

		const myUrn = `urn:li:person:${meResponse.id}`;

		for (let i = 0; i < items.length; i++) {
			const resource = this.getNodeParameter('resource', i) as string;
			const operation = this.getNodeParameter('operation', i) as string;

			// ----------------------
			// CREATE POST
			// ----------------------
			if (resource === 'post' && operation === 'createPost') {
				const postText = this.getNodeParameter('postText', i) as string;

				const body = {
					author: myUrn,
					lifecycleState: 'PUBLISHED',
					specificContent: {
						'com.linkedin.ugc.ShareContent': {
							shareCommentary: { text: postText },
							shareMediaCategory: 'NONE',
						},
					},
					visibility: {
						'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
					},
				};

				const response = await this.helpers.requestOAuth2.call(
					this,
					'linkedInOAuth2Api',
					{
						method: 'POST',
						url: 'https://api.linkedin.com/v2/ugcPosts',
						headers: {
							'LinkedIn-Version': '202501',
							'Content-Type': 'application/json',
						},
						body,
						json: true,
					}
				);

				returnData.push(response);
			}
// ADD COMMENT TO POST (FIXED)
// ----------------------
if (resource === 'comment' && operation === 'addComment') {
	const postUrn = this.getNodeParameter('postUrn', i) as string; // e.g. urn:li:activity:7382704756709847040
	const commentText = this.getNodeParameter('commentText', i) as string;

	// Validate URN format
	if (!postUrn.startsWith('urn:li:activity:')) {
		throw new Error(`Invalid post URN: ${postUrn}. Must start with 'urn:li:activity:'`);
	}

	const body = {
		actor: myUrn,
		message: { text: commentText },
	};

	const response = await this.helpers.requestOAuth2.call(
		this,
		'linkedInOAuth2Api',
		{
			method: 'POST',
			url: `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(postUrn)}/comments`,
			headers: {
				'LinkedIn-Version': '202501',
				'Content-Type': 'application/json',
			},
			body,
			json: true,
		}
	);

	returnData.push(response);
}
			// ----------------------
			// GET COMMENTS OF POST
			// ----------------------
			if (resource === 'comment' && operation === 'getComments') {
				const postUrn = this.getNodeParameter('postUrn', i) as string;
				const count = this.getNodeParameter('count', i) as number;

				const response = await this.helpers.requestOAuth2.call(
					this,
					'linkedInOAuth2Api',
					{
						method: 'GET',
						url: `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(postUrn)}/comments?count=${count}`,
						headers: { 'LinkedIn-Version': '202501' },
						json: true,
					}
				);

				if (response.elements) returnData.push(...response.elements);
				else returnData.push(response);
			}

// ----------------------
// REPLY TO COMMENT (FIXED)
// ----------------------
if (resource === 'comment' && operation === 'replyComment') {
	const parentCommentUrn = this.getNodeParameter('parentCommentUrn', i) as string;
	const replyText = this.getNodeParameter('replyText', i) as string;

	const body = {
		actor: myUrn,
		message: { text: replyText },
		parentComment: parentCommentUrn,
	};

	const response = await this.helpers.requestOAuth2.call(
		this,
		'linkedInOAuth2Api',
		{
			method: 'POST',
			url: `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(parentCommentUrn)}/comments`,
			headers: {
				'LinkedIn-Version': '202501',
				'Content-Type': 'application/json',
			},
			body,
			json: true,
		}
	);

	returnData.push(response);
}
			// ----------------------
			// GET REPLIES OF COMMENT
			// ----------------------
			if (resource === 'comment' && operation === 'getReplies') {
				const parentCommentUrn = this.getNodeParameter('parentCommentUrn', i) as string;
				const count = this.getNodeParameter('count', i) as number;

				const response = await this.helpers.requestOAuth2.call(
					this,
					'linkedInOAuth2Api',
					{
						method: 'GET',
						url: `https://api.linkedin.com/v2/socialActions/${encodeURIComponent(parentCommentUrn)}/comments?count=${count}`,
						headers: { 'LinkedIn-Version': '202501' },
						json: true,
					}
				);

				if (response.elements) returnData.push(...response.elements);
				else returnData.push(response);
			}
		}

		return [this.helpers.returnJsonArray(returnData)];
	}
}
