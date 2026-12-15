// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import { SITE_URL, SITE_NAME, REPO_URL } from './site.config.mjs';

const lessons = [
	'guides/pki-foundations',
	'guides/build-your-ca',
	'guides/issue-and-inspect',
	'guides/mtls-nginx',
	'guides/eap-tls-freeradius',
	'guides/operations',
	'guides/acme',
	'guides/ssh-certificates',
];

export default defineConfig({
	site: SITE_URL,
	integrations: [
		starlight({
			title: SITE_NAME,
			disable404Route: true,
			// Shows a "Last updated" date from git on each page. Needs full git history in the build.
			lastUpdated: true,
			description:
				'A free, hands-on place to learn certificate technologies. Build a real CA, secure services with mTLS and set up EAP-TLS using open-source tools.',
			logo: {
				light: './src/assets/logo-light.svg',
				dark: './src/assets/logo.svg',
				alt: '',
			},
			favicon: '/favicon.svg',
			customCss: [
				'@fontsource-variable/dm-sans',
				'@fontsource-variable/fraunces/soft.css',
				'@fontsource/kalam/latin-400.css',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/custom.css',
			],
			expressiveCode: {
				// Ink on tinted paper in light mode, and the same inks on warm brown in dark mode.
				themes: ['vitesse-dark', 'vitesse-light'],
				useStarlightUiThemeColors: false,
				// Wrap long expected-output lines (fingerprints, key IDs); keep commands on one line so they scroll.
				defaultProps: {
					wrap: true,
					overridesByLang: { 'sh,bash,shell,powershell,nginx': { wrap: false } },
				},
				styleOverrides: {
					codeBackground: ({ theme }) => (theme.type === 'dark' ? '#28211a' : '#f6eedf'),
					borderColor: 'var(--pf-border)',
					borderRadius: '0.375rem',
					frames: {
						frameBoxShadowCssValue: 'var(--pf-shadow)',
						editorActiveTabIndicatorTopColor: 'transparent',
						editorActiveTabIndicatorBottomColor: 'transparent',
						editorActiveTabBackground: 'var(--pf-raised)',
						editorActiveTabForeground: 'var(--pf-muted)',
						editorTabBarBackground: 'var(--pf-raised)',
						editorTabBarBorderBottomColor: 'var(--pf-border)',
						terminalBackground: ({ theme }) => (theme.type === 'dark' ? '#28211a' : '#f6eedf'),
						terminalTitlebarBackground: 'var(--pf-raised)',
						terminalTitlebarForeground: 'var(--pf-muted)',
						terminalTitlebarBorderBottomColor: 'var(--pf-border)',
						// No window buttons: these are printed listings, not app windows.
						terminalTitlebarDotsOpacity: '0',
					},
					codeFontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
					uiFontFamily: "'DM Sans Variable', ui-sans-serif, system-ui, sans-serif",
				},
			},
			plugins: [starlightLinksValidator()],
			routeMiddleware: './src/routeData.ts',
			editLink: {
				baseUrl: `${REPO_URL}/edit/main/`,
			},
			social: [{ icon: 'github', label: 'GitHub', href: REPO_URL }],
			components: {
				Header: './src/components/Header.astro',
				ThemeProvider: './src/components/ThemeProvider.astro',
				PageTitle: './src/components/PageTitle.astro',
				Footer: './src/components/Footer.astro',
			},
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Learning Path', link: '/path/' },
						{ label: 'All modules', link: '/guides/' },
						{ slug: 'setup' },
					],
				},
				{ label: 'Modules', items: lessons.map((slug) => ({ slug })) },
				{ label: 'Reference', items: [{ slug: 'glossary' }, { slug: 'about' }] },
			],
		}),
	],
});
