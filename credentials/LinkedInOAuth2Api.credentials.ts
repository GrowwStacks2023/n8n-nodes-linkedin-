// import { ICredentialType, INodeProperties } from 'n8n-workflow';
// export class LinkedInOAuth2Api implements ICredentialType {
//     name = 'linkedInOAuth2Api';
//     displayName = 'LinkedIn OAuth2 API';
//     documentationUrl = 'https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow';
//     extends = ['oAuth2Api']; // Enables "Sign in with LinkedIn" flow
//     properties: INodeProperties[] = [
//         {
//             displayName: 'Client ID',
//             name: 'clientId',
//             type: 'string',
//             default: '',
//             typeOptions: { password: true },
//             placeholder: 'Your LinkedIn App Client ID',
//         },
//         {
//             displayName: 'Client Secret',
//             name: 'clientSecret',
//             type: 'string',
//             typeOptions: { password: true }, // hidden by default, visible on clicking eye
//             default: '',
//             placeholder: 'Your LinkedIn App Client Secret'
//         },
//         {
//             displayName: 'Redirect URI',
//             name: 'redirectUri',
//             type: 'string',
//             default: 'http://localhost:5678/rest/oauth2-credential/callback',
//             description:
//                 'Must exactly match one of your authorized redirect URIs in your LinkedIn app settings.',
//         },
//         {
//             displayName: 'Scope',
//             name: 'scope',
//             type: 'string',
//             default: 'profile openid w_member_social email r_organization_social w_member_social r_organization_admin r_basicprofile r_organization_admin', // User defines scope during connection
//             description:
//                 'Space-separated list of permissions, e.g. "r_liteprofile w_member_social"',
//         },
//         {
//             displayName: 'Authorization URL',
//             name: 'authUrl',
//             type: 'hidden',
//             default: 'https://www.linkedin.com/oauth/v2/authorization',
//         },
//         {
//             displayName: 'Access Token URL',
//             name: 'accessTokenUrl',
//             type: 'hidden',
//             default: 'https://www.linkedin.com/oauth/v2/accessToken',
//         },
//         {
//             displayName: 'Authentication Method',
//             name: 'authMethod',
//             type: 'hidden',
//             default: 'body', // client_id and client_secret sent in POST body
//         },
//         {
//             displayName: 'Grant Type',
//             name: 'grantType',
//             type: 'hidden',
//             default: 'authorizationCode', // Required for user authorization
//         },
//     ];
// }







import { ICredentialType, INodeProperties } from 'n8n-workflow';
export class LinkedInOAuth2Api implements ICredentialType {
    name = 'linkedInOAuth2Api';
    displayName = 'LinkedIn OAuth2 API';
    documentationUrl = 'https://learn.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow';
    extends = ['oAuth2Api']; // Enables "Sign in with LinkedIn" flow
    properties: INodeProperties[] = [
        {
            displayName: 'Client ID',
            name: 'clientId',
            type: 'string',
            default: '',
            typeOptions: { password: true },
            placeholder: 'Your LinkedIn App Client ID',
        },
        {
            displayName: 'Client Secret',
            name: 'clientSecret',
            type: 'string',
            typeOptions: { password: true }, // hidden by default, visible on clicking eye
            default: '',
            placeholder: 'Your LinkedIn App Client Secret'
        },
        {
            displayName: 'Redirect URI',
            name: 'redirectUri',
            type: 'string',
            default: 'http://localhost:5678/rest/oauth2-credential/callback',
            description:
                'Must exactly match one of your authorized redirect URIs in your LinkedIn app settings.',
        },
        {
            displayName: 'Scope',
            name: 'scope',
            type: 'string',
            default: 'profile openid w_member_social email r_organization_social r_organization_admin r_basicprofile r_organization_admin', // User defines scope during connection
            description:
                'OAuth scopes for your LinkedIn app. Default works for Share on LinkedIn + Sign In products.',
        },
        {
            displayName: 'Authorization URL',
            name: 'authUrl',
            type: 'hidden',
            default: 'https://www.linkedin.com/oauth/v2/authorization',
        },
        {
            displayName: 'Access Token URL',
            name: 'accessTokenUrl',
            type: 'hidden',
            default: 'https://www.linkedin.com/oauth/v2/accessToken',
        },
        {
            displayName: 'Authentication Method',
            name: 'authMethod',
            type: 'hidden',
            default: 'body', // client_id and client_secret sent in POST body
        },
        {
            displayName: 'Grant Type',
            name: 'grantType',
            type: 'hidden',
            default: 'authorizationCode', // Required for user authorization
        },
    ];
}