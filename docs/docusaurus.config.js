// @ts-check
import { themes as prismThemes } from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
    title: 'Sarge',
    favicon: 'img/favicon.ico',
    future: { v4: true },

    url: 'https://sandboxnu.github.io',
    baseUrl: '/',

    onBrokenLinks: 'throw',

    presets: [
        [
            'classic',
            /** @type {import('@docusaurus/preset-classic').Options} */
            ({
                docs: {
                    routeBasePath: '/',
                    sidebarPath: './sidebars.js',
                    editUrl: 'https://github.com/sandboxnu/sarge/tree/main/docs/',
                },
                blog: false,
                theme: { customCss: './src/css/custom.css' },
            }),
        ],
    ],

    themeConfig:
        /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
        ({
            colorMode: { respectPrefersColorScheme: true },
            navbar: {
                title: 'Sarge',
                logo: { alt: 'Sarge', src: 'img/logo.svg' },
                items: [
                    { href: 'https://github.com/sandboxnu/sarge', label: 'GitHub', position: 'right' },
                ],
            },
            prism: {
                theme: prismThemes.github,
                darkTheme: prismThemes.dracula,
            },
        }),
};

export default config;
