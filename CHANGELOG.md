# [1.15.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.14.0...v1.15.0) (2026-12-22)


### Features

* live-catalog skill, style registry, bun ([5f2983a](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/5f2983aefea4ff5ec25f25d6091db0c0c62516af))

# [1.14.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.13.0...v1.14.0) (2026-10-03)


### Features

* **mcp:** source metadata from the registry ([a6a3b97](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/a6a3b97aff7c733a1a04c9f42e513e9862d2460f)), closes [#anchor](https://github.com/Michael-Obele/shadcn-svelte-mcp/issues/anchor)

# [1.13.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.12.0...v1.13.0) (2026-10-02)


### Features

* **mcp:** add unified catalog service for search and discovery ([5859723](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/58597231ffd195d3fa8362ec8e6a5383ec6bd9da))

# [1.12.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.11.3...v1.12.0) (2026-09-30)


### Features

* **agents:** add per-editor Shadcn Svelte agent and design skill docs ([ecbd2df](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/ecbd2df4fc947c9c9b67d04c78b5f8a0aad9eff2))

## [1.11.3](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.11.2...v1.11.3) (2026-09-13)


### Bug Fixes

* remove extra blank line in shadcn-utils ([7a347bd](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/7a347bd63633f74924d7a016301786a835a39af0))

## [1.11.2](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.11.1...v1.11.2) (2026-09-13)


### Bug Fixes

* **release:** enable patch releases for refactor type ([4017df3](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/4017df35416ecd2debf03f58284835d309b21057))

## [1.11.1](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.11.0...v1.11.1) (2026-09-12)


### Bug Fixes

* **release:** publish to npm via semantic-release with trusted publishing ([bb82f6d](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/bb82f6dc766ac76a35106bf23ec8f5361f6d6183))
* **release:** sync serverVersion export in version scripts ([f80fe4c](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/f80fe4c00838757a3712bbee3e836361736d5d2c))

# [1.11.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.10.0...v1.11.0) (2026-09-12)


### Bug Fixes

* keep stdio protocol stream clean by redirecting logs to stderr ([277908c](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/277908c5bc53760acaf121178571d062655b0414))


### Features

* add tool-usage prompt with centralized ([fa70d13](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/fa70d13c251b6160dd9d44a799a05690d15e72da))
* complete tmcp migration — KV-backed Worker sessions and docs ([787560f](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/787560f18a354abf7e2fda7eaac8c3a1b40194a0))
* migrate Mastra MCP server to tmcp with valibot schemas ([b4c7b15](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/b4c7b15f4a19a1bfb3328b2ee21806ac9876e8cf))
* remove legacy Mastra codebase from docs and configs ([60fe1a2](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/60fe1a24ad80d87444a27a2f5eb11ad9fc364708))

# [1.10.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.9.1...v1.10.0) (2026-05-02)


### Features

* implement comma-separated query handling and fallback results in search tool ([d628f59](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/d628f59c6c43ef65b3ccf757acfbf6c61fc80183))

## [1.9.1](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.9.0...v1.9.1) (2026-04-26)


### Bug Fixes

* enhance icon search functionality with scoring and tokenization ([1c549b9](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1c549b99242a31f50afda287793dd9d801854299))

# [1.9.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.8.1...v1.9.0) (2026-04-26)


### Features

* add parseMultiIconQuery function for improved multi-icon name handling ([478ad30](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/478ad302d8da189af82ee187f12ccba869c5fa30))

## [1.8.1](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.8.0...v1.8.1) (2026-04-03)


### Bug Fixes

* improve error handling and logging for text-based endpoint fetching in doc-fetcher service ([1c2996e](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1c2996ea9d603f673ed4e366d3ff1766ad81f97d))

# [1.8.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.7.0...v1.8.0) (2026-03-31)


### Features

* enhance bits-ui-get and shadcn-svelte-get tools with improved resolution logic and documentation; add icon name normalization in shadcn-svelte-icons tool ([d58fe4d](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/d58fe4d0f0b9537c8f4d65c939fcb06604275139))
* refine guidance on using bits-ui-get and shadcn-svelte-get for improved component resolution and API clarity ([397ab86](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/397ab86ec40ee2aa1d44965dc27198c2caff0390))

# [1.7.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.6.0...v1.7.0) (2026-03-28)


### Features

* add shadcn-sveltekit-design skill documentation, evaluation prompts, and MCP workflow guidelines ([f19662e](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/f19662efef133608383b69a62206f401b61c834c))
* add Skills.sh skill for designing SvelteKit pages and components ([6013bd0](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/6013bd0b9d9687af2196ab653160295880a3c8e9))

# [1.6.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.5.0...v1.6.0) (2026-01-26)


### Features

* add error handling and self-correction guidelines for shadcn-svelte-get and bits-ui-get tools ([63912c7](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/63912c7eb6fd5cae1f49489cdc369b67aaf8ecc5))
* enhance bits-ui-get and shadcn-svelte-get tools with improved documentation and error handling; add Bits UI component discovery service ([6a7cdd6](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/6a7cdd6f63a2c298d51b011efd1350e762536a4c))

# [1.5.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.4.0...v1.5.0) (2026-01-26)


### Features

* add error handling and self-correction guidelines for shadcn-svelte-get and bits-ui-get tools ([1acea9a](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1acea9a8354178b2cb46e69a0f44ee954d4dcaed))
* enhance ToolResponse structure in bits-ui-get and shadcn-svelte-get tools with suggestions and next steps for improved user guidance ([8272d37](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/8272d37a6b02b01d7d6db99e41548314470c1fbd))

# [1.4.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.3.0...v1.4.0) (2026-01-26)


### Features

* update bits-ui-get and shadcn-svelte-get tools with improved descriptions and usage notes for clarity ([b3e0771](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/b3e0771fcc97aac26aa5d8e61f48136d2b26260b))

# [1.3.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.2.0...v1.3.0) (2026-01-11)


### Features

* enhance CLI command functionality and improve ToolResponse structure ([28a8ad9](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/28a8ad90ce741b51f15ca73cf7aa2382a48255cd))
* refactor bits-ui-get and shadcn-svelte-get tools for improved LLM integration and response structure; add utility functions for enhanced code fetching and parsing ([e502600](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/e5026001cd32851ec43612aec02cc7d38fb38721))

# [1.2.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.1.0...v1.2.0) (2025-12-30)


### Features

* enhance AI assistant instructions and improve Bits UI integration ([1d2f7c9](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1d2f7c99c876667028eb18735626ed83ebcf832d))

# [1.1.0](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.24...v1.1.0) (2025-12-30)


### Features

* integrate Bits UI API documentation and enhance component discovery ([9260309](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/9260309acb3fee124c4a3808ae6d8c2d9d4d6ce9))

## [1.0.24](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.23...v1.0.24) (2025-12-07)


### Bug Fixes

* update release rule for feat type to minor ([5497d84](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/5497d844b05fd6688b01193f47f45b7af9f000a6))

## [1.0.23](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.22...v1.0.23) (2025-12-07)


### Features

* enhance shadcn-svelte tools with improved package manager support and icon import limits ([641fee8](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/641fee82e66956723b92828d56043c505f50ad65))

## [1.0.22](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.21...v1.0.22) (2025-12-07)


### Features

* enhance shadcn-svelte tools with package manager support and improved icon search messages ([1f2cb37](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1f2cb37bb8eefce3c8baca5f311ab41a70992600))

## [1.0.21](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.20...v1.0.21) (2025-11-28)


### Features

* add MCP Prompts System documentation and update agent instructions ([db14b32](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/db14b32cee7197137d4367c4fc4f7ec8cf533e1f))

## [1.0.20](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.19...v1.0.20) (2025-11-08)


### Features

* add comprehensive CLI usage and theming guides to shadcn-svelte prompts ([8908563](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/8908563ead8e3c202510fc719b7b580a5216b671))
* add comprehensive documentation for MCP Prompts and Course System ([cc38624](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/cc38624b9e977946aa8e41a848ab5c845cbd4040))
* enhance shadcn-svelte agent instructions for clarity and tool usage ([bad1823](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/bad1823ad8c573f633268f70fb6b20efc5a43bef))

## [1.0.19](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.18...v1.0.19) (2025-11-07)


### Features

* implement caching for Lucide icon and tag data fetching ([fd171ae](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/fd171ae137aaa3b7dd1c95fdd1752a5e7ca87cda))
* replace utility tool with icons tool for Lucide icon search and browsing ([1c4db92](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1c4db9260dac7621aa7d88835062164e55d08bee))

## [1.0.18](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.17...v1.0.18) (2025-11-07)


### Bug Fixes

* update README to clarify Mastra Cloud reliability and tool discovery issue ([104a49a](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/104a49a4206af77fea865aff8e7649d0a8a23e40))

## [1.0.17](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.16...v1.0.17) (2025-11-07)


### Bug Fixes

* update semantic release config to pass version to sync script ([993c1dc](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/993c1dca9f1529221cb1ff788c9f98c217f3d943))

## [1.0.16](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.15...v1.0.16) (2025-11-07)


### Bug Fixes

* update versioning script and synchronize version in mcp-server.ts to 1.0.14 ([ef41457](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/ef41457cb165e28573c62d18388d8299c8a659ef))

## [1.0.15](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.14...v1.0.15) (2025-11-07)


### Bug Fixes

* extend caching duration from 24 hours to 3 days across documentation and codebase ([8e7d8fe](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/8e7d8fe5877e0811919b950e769d9529dedb394e))
* update deployment commands in render.yaml to use bun and bump mastra version in package.json and bun.lock ([758e0a8](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/758e0a89a957c022555678f4958cea76d8ca0be6))


### Features

* add shadcnSvelteSearchTool to shadcnSvelteAgent for enhanced component search functionality ([3320bb9](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/3320bb9d324610f2500c86e7ee55581eea16dad6))

## [1.0.14](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.13...v1.0.14) (2025-11-03)


### Bug Fixes

* remove Firecrawl API configuration from Render.com deployment ([a6f4a49](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/a6f4a49b149497782d0da071756f1a4b0de891b1))

## [1.0.13](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.12...v1.0.13) (2025-11-03)


### Features

* add Render.com deployment configuration for shadcn-svelte-mcp ([f56adbb](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/f56adbb016ab565205b3b5231b523d294c42b47c))

## [1.0.12](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.11...v1.0.12) (2025-11-03)


### Features

* update bundler externals to include fuse.js and enhance documentation for icons in shadcn-svelte-list tool ([252ca48](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/252ca4883cffcfffbd6205f3379b0f4eff1f3e68))

## [1.0.11](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.10...v1.0.11) (2025-11-03)


### Bug Fixes

* add bundler externals for crawlee in mastra/index.ts ([398e45f](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/398e45fd8402bb7f15d30efbf59d7add4032bbab))

## [1.0.10](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.9...v1.0.10) (2025-11-03)


### Features

* add bundler configuration with externals for crawlee ([907383f](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/907383f7bc1147b9ad11b61ea21341835d7a2670))

## [1.0.9](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.8...v1.0.9) (2025-11-03)


### Features

* add installation badge for MCP server in README ([2fcf099](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/2fcf099dd7e719fafde06cdeced56c466793588b))
* update README with new features and enhancements, including advanced search and additional tools ([a4324a6](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/a4324a6417bdb0a3374a3bc778796917a7f36534))

## [1.0.8](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.7...v1.0.8) (2025-11-03)


### Features

* integrate Fuse.js for advanced fuzzy search and add install commands in search results ([fb9e25b](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/fb9e25bd343dcef7279e076997dea13cd12e273f))

## [1.0.7](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.6...v1.0.7) (2025-11-03)


### Features

* enhance search functionality by integrating component discovery and improving scoring logic ([3e70c65](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/3e70c6521b157f0cfb76a375b2b94ed0dfd8691c))

## [1.0.6](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.5...v1.0.6) (2025-11-03)


### Features

* add version synchronization scripts and update README with new commands ([52590c3](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/52590c3d17e3868d00978aca8183fbc02e74027f))
* replace version check steps with auto-sync in workflows and scripts ([b894618](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/b89461887de693e63ba6b41654fc920d5fcadbef))

## [1.0.5](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.4...v1.0.5) (2025-11-03)


### Bug Fixes

* revert version number to 1.0.4 in MCP server configuration ([f434b1e](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/f434b1e155a7560fe6be1c3564f37031ceadc881))


### Features

* add search functionality for components and documentation, update README and package.json ([d9be80e](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/d9be80ecc82e147e8637c888d30db103b462997b))
* add support for icon search functionality and enhance documentation for the 'icons' action ([1d96225](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/1d9622568dcac86af12742c5fc228c3819a3fbae))
* add unescapeMarkdown function to fix escaped quotes in Markdown content ([68c09ba](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/68c09ba8e86d309bf3cca5485bea222406bc0d6d))
* enhance documentation fetching and improve error handling in component discovery ([a2eae60](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/a2eae60cc8b4b32553c5b0a30a6b8a8afbb33e43))

## [1.0.4](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.3...v1.0.4) (2025-10-23)


### Features

* add version consistency check script and CI safeguards ([f8844b1](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/f8844b183bade76946b5f6cb7a08ddb70657666e))

## [1.0.3](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.2...v1.0.3) (2025-10-23)


### Bug Fixes

* move conventional-changelog-conventionalcommits dependency to devDependencies in package.json and bun.lock ([b8f500c](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/b8f500cba7c84b853ebac67a4192706c22e206af))

## [1.0.2](https://github.com/Michael-Obele/shadcn-svelte-mcp/compare/v1.0.1...v1.0.2) (2025-10-23)


### Bug Fixes

* add conventional-changelog-conventionalcommits dependency in package.json and bun.lock ([0be88fe](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/0be88fe5e70f392de268ae1cea64fc677bf6f7b0))
* add Node.js setup step in semantic-release workflow ([42c73fb](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/42c73fbeee9420104da6931502cc043b679e2f0f))
* change dependency installation from bun to npm in semantic-release workflow ([a9f162f](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/a9f162f30ab910dcce642ed61d32397b5e8f1b43))
* switch from Node.js to Bun for setup and dependency installation in semantic-release workflow ([6ab14f8](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/6ab14f82f36f44ffd1bb659f900b60eb5e72f5d8))
* update Node.js version to 24.10.0 in semantic-release workflow ([8b61613](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/8b6161330b8b4c00a7c882286d9c6db585a59b0e))


### Features

* add script to update version in mcp-server.ts based on package.json ([83b4e0a](https://github.com/Michael-Obele/shadcn-svelte-mcp/commit/83b4e0abd8c936b08d14c5c98c8d5aa994b3d151))

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-XX

### Added

- Production deployment on Mastra Cloud (https://shadcn-svelte-mcp.server.mastra.cloud)
- Three powerful MCP tools for shadcn-svelte components:
  - `shadcnSvelteListTool` - List all components and documentation
  - `shadcnSvelteGetTool` - Get detailed component documentation
  - `shadcnSvelteIconsTool` - Lucide Svelte icon browsing and search (icons action)
- Support for multiple AI code editors (Cursor, Windsurf, VS Code, Zed, Claude Code, Codex)
- HTTP and SSE transport protocols
- Comprehensive component registry with 59+ components
- Complete installation documentation for all major editors
- GitHub Actions workflows for automated versioning and releases

### Changed

- Renamed MCP server from "Shadcn Svelte Documentation Server" to "Shadcn Svelte Docs"
- Simplified architecture to MCP Server only (removed optional MCP Client)
- Updated README with v1.0.0 announcement and editor installation guides

### Removed

- MCP Client implementation (not needed for this project's use case)
- Example MCP agent that used external tools
- Test script for MCP client

### Fixed

- Clarified "Tool not found" error is UI display issue, not server configuration
- Updated documentation to distinguish between MCP Server and MCP Client roles

## [0.1.0] - Initial Development

### Added

- Initial Mastra-based MCP server implementation
- Component documentation registry
- Basic tool implementations
- Development and testing infrastructure
