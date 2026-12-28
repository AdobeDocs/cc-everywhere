---
keywords:
  - Breaking changes
  - Added
  - Enhancements
  - What's new
  - Known Issues
  - Embed SDK changelog
  - Changelog
title: Changelog
description: All notable changes are documented in this page.
contributors:
  - https://github.com/nimithajalal
  - https://github.com/undavide
---

# Changelog

Release notes for the Adobe Express Embed SDK, with the newest release first.\<br>\<br>\<a href="https://raw.githubusercontent.com/AdobeDocs/cc-everywhere/refs/heads/main/src/pages/feed.xml" style="display: inline-flex; align-items: center; gap: 6px;">\<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20">\<circle cx="6.18" cy="17.82" r="2.18" fill="#eb1000"/>\<path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z" fill="#eb1000"/>\</svg>\<span>Subscribe via RSS\</span>\</a>

## [v4.60.10] 2026-12-17

### Fixed

- Fixed an issue where the experience would not close under rare cases.

### Documentation

- Added a tutorial for implementing [Partner Auth](../tutorials/client-auth-provider.md) to centralize generative AI usage metering.

## [v4.60.9] 2026-11-20

### Fixed

- Fixed a Safari iframe rendering issue that caused improper display of the embedded content.

## [v4.60.8] 2026-11-18

### Added

- [`canvasSize`](../../v4/shared/src/types/module/doc-config-types/interfaces/fde-edit-design-doc-config.md): added option to configure a custom sized canvas for the [`editDesign()`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#editdesign) module.

### Changed

- The `"print"` variant in [`createDesign()`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#createdesign) now doesn't display Crop Marks by default. At the same time, the default value for `includeCropMarks` in [`PdfPrintConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/pdf-print-config.md) is now `false`.

## [v4.59.11] 2026-10-29

- Various performance improvements and fixes.

## [v4.58.15] 2026-10-21

### Added

- [`module.createGuidedDesign`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#createguideddesign): added a new module that launches a guided design creation flow in EDE.

## [v4.57.22] 2026-10-08

### Added

- Added [`EditFurtherIntent.ERASE`](../../v4/shared/src/types/export-config-types/enumerations/edit-further-intent.md) to the starting intent for Edit Image.
- Various performance improvements and fixes.

## [v4.56.21] 2026-09-30

### Added

- Added per-document success/failure status to the [migrateAssets()](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#migrateassets) `MigrateAssetsResult`.
- Added optional `tooltip` field to [`PublishExportOption`](../../v4/shared/src/types/export-config-types/interfaces/publish-export-option.md#properties) in `ExportConfig`, letting hosts customize the hover tooltip text on publish-target export buttons.

## [v4.55.8] 2026-09-24

### Documentation

- Added a new [Embedded Design Editor (EDE) concept guide](../concepts/ede.md) that introduces EDE's configurable, focused creation experiences, along with companion [Create Design](../concepts/ede-create-design.md) and [Edit Design](../concepts/ede-edit-design.md) guides.
- Added a new [Embedded Design Editor tutorial](../tutorials/embedded-design-editor.md) that walks through building a Create Design → Edit Design flow step by step.

## [v4.55.8] 2026-09-16

### Added

- [`migrateAssets()`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#migrateassets): Added support for asset migration (guest to logged-in user) in the [Partner Assertion](../../v4/shared/src/types/authentication-types/index.md#interfaces) workflow.
- [`DesignViewerContext`](../../v4/sdk/src/context/3p/design-viewer-context/classes/design-viewer-context.md): Added support for accessing the context of the Design Viewer, allowing host applications to provide additional assets after the initial load via the [`updateDesignAssets`](../../v4/sdk/src/context/3p/design-viewer-context/classes/design-viewer-context.md#updatedesignassets) method.
- [`hideTemplatePreview`](../../v4/shared/src/types/module/app-config-types/interfaces/browse-mode-config.md#properties): Added a configuration option to hide Template Preview, allowing clients to navigate directly to the editor after selecting a template.

## [4.54.18] 2026-09-02

### Added

- [`editorGuideConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/editor-guide-config.md): Added a new property to configure the visibility of Bleed, Margins, and Rulers in the Edit Design module's UI.
- [`pdfPrintConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/pdf-print-config.md): Added a new property to configure the print-ready PDF export in the Edit Design module (`"print"` variant), including Crop Marks, Bleed, Color Mode, and ICC Profile.

### Fixed

- `createDesign()` with `"print"` variant now correctly displays bleed in the editor preview.

### Documentation

- Added a new [Analytics concept guide](../concepts/host-app-trigger.md) that explains how partners can configure the required analytics data to provide consistent launch attribution for Embed SDK workflows.

## [4.53.3] 2026-08-13

### Added

- [`PartnerAssertionAuthConfig`](../../v4/shared/src/types/authentication-types/index.md#type-aliases): Added a new `PartnerAssertionAuthConfig` interface to support partner assertion authentication in the SDK. This allows host applications to provide a partner assertion token for authentication purposes (guest, signed-in, or guest-to-user transition), enabling seamless integration with partner systems.
- [`PublishAction.previewConfig`](../../v4/shared/src/types/export-config-types/interfaces/publish-action.md#properties): Added a new `previewConfig` property of type [`AssetPreviewConfig`](../../v4/shared/src/types/export-config-types/interfaces/asset-preview-config.md) to the `PublishAction` interface, allowing host applications to configure an additional image as the output preview of the exported asset.

## [4.51.14] 2026-08-05

### Added

- [`CCEverywhere.DesignViewerDocConfig`](../../v4/shared/src/types/module/doc-config-types/interfaces/design-viewer-doc-config.md): Adding support to Design Viewer to accept multiple assets in the `docConfig`.
- [`CCEverywhere.EditorAppConfig.editorMode`](../../v4/shared/src/types/editor/app-config-types/interfaces/base-editor-app-config.md#properties): Added a new optional `editorMode` property to the Full Editor `appConfig`. When set to `'assistant'`, the editor opens with the AI Assistant panel active, giving users immediate access to AI-powered editing features without any extra clicks.

## [4.50.23] 2026-07-24

### Added

- Added a new [Template Browser v2 concept guide](../concepts/template-browser-v2.md) that covers the implementation details of the **new tabbed Template Browser experience for authenticated users**. This version coexists with the existing Template Browser v1, which remains unchanged and available.

## [4.48.12] 2026-06-16

General improvements and bug fixes.

## [4.45.20] 2026-04-14

### Documentation

- Added a new [Design Viewer concept guide](../concepts/design-viewer.md) that covers the implementation details of the Design Viewer module.

## [4.44.14] 2026-03-19

### Added

- **[`CCEverywhere.viewDesign`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#viewdesign)**: Added a new Design Viewer module to the SDK, alongside with a dedicated [`DesignViewerAppConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/design-viewer-app-config.md) interface to configure the module and a [`DesignViewerDocConfig`](../../v4/shared/src/types/module/doc-config-types/interfaces/design-viewer-doc-config.md) interface to pass the document configuration.

## [4.43.13] 2026-03-10

### Documentation

- Expanded the **Mobile Web Concept Guide** to cover all the implementation details:
  - New [Overview](../concepts/mobile-web-support-overview.md) with a clear comparison between Mobile Web and Mobile SDKs.
  - New [Mobile Web in a WebView](../concepts/mobile-web-support-webview.md) concept guide that covers the implementation details of the experience for iOS and Android apps.
  - Improved information architecture for the Mobile Web section.
- New [Mobile Web tutorial](../tutorials/mobile-web.md) with a Fantasy Sports themed, badge creation end-to-end example with working sample projects for Web (client and server), Android and iOS.

## [4.41.14] 2026-01-30

### API Enhancement

- **[`CCEverywhere.PublishAction.outputType`](../../v4/shared/src/types/export-config-types/interfaces/publish-action.md)**: Added an option to change the output file type as Blob for Quick Actions and Module Workflows.
- **[`CCEverywhere.PublishConfig.outputType`](../../v4/shared/src/types/module/app-config-types/interfaces/publish-config.md#properties)**: Added a new asset data type to account for the Blob output type.

## [4.40.30] 2026-01-09

### API Enhancement

- **[`CCEverywhere.BaseAppConfig.metaData`](../../v4/shared/src/types/design-config-types/interfaces/base-app-config.md#properties)**: Enabled metadata support, allowing custom key-value pairs to be passed across all workflows.

## [4.39.13] 2025-11-24

### Maintenance release

## 2025-11-14

### Documentation

- Added a new [Template Browser concept guide](../concepts/template-browser.md) that covers the implementation details of the new Template Browser experience.

## [4.38.19] 2025-11-10

### API Enhancement

- [`CCEverywhere.BaseAppConfig.useClientAuth`](../../v4/shared/src/types/design-config-types/interfaces/base-app-config.md#properties): Added a new feature to enable no consumption of credits for Generative AI workflows. This configuration can only be used for Generate Image and Edit Image workflows for selected enabled partners.
- **[`CCEverywhere.CallBackTarget.CALLBACK`](../../v4/shared/src/types/export-config-types/enumerations/call-back-target.md#callback)**: Added a new callback export target to trigger callback actions without publishing or downloading assets.
- **Custom Message Workflow**:
  - Added [`WORKFLOW_CONTEXT`](../../v4/shared/src/messenger/message-types/enumerations/message-type.md#workflow_context) message type for module-specific communication.
  - New [`CustomMessage`](../../v4/shared/src/messenger/message-types/interfaces/custom-message.md) interface includes instance ID, request ID, action, intent, and optional data.
  - Added [`CustomMessageAction`](../../v4/shared/src/messenger/message-types/enumerations/custom-message-action.md) enum with actions for notifying unsaved changes and requesting assets.
- **[`CCEverywhere.ModalContainerConfig.showExpressIconWithText`](../../v4/shared/src/types/container-config-types/interfaces/modal-container-config.md#properties)**: the new default loading experience will include the Express logo plus text.

### Tech Enhancement

- **[CCEverywhere.BaseEditorAppConfig.canvasBackgroundColor](../../v4/shared/src/types/editor/app-config-types/interfaces/base-editor-app-config.md#properties)**: Added support to configure the canvas background color (String in the `RRGGBBAA` HEX format).

## [4.36.26] 2025-10-08

### API Enhancement

- **[`CCEverywhere.ModuleWorkflow.CancelCallback`](../../v4/shared/src/types/callbacks-types/type-aliases/cancel-callback.md)**: Added optional parameter `isEscapePressed` as part of `onCancel` callback which is `true` if the cancel was triggered by escape key press during loading.
- **[`CCEverywhere.HostInfo.coiEnabled`](../../v4/shared/src/types/host-info-types/interfaces/host-info-specified-base.md#properties)**: Added property in `HostInfo` to indicate if COI (Cross-Origin Isolation) is enabled for client.
- **[`CCEverywhere.BaseContainerConfig.iframeTitle`](../../v4/shared/src/types/container-config-types/interfaces/base-container-config.md#properties)**: Added support to configure iframe title for accessibility.

### Tech Enhancement

- **[`CCEverywhere.BrowseSearchBaseConfig.rootCollectionId`](../../v4/shared/src/types/browse-search-config-types/interfaces/browse-search-base-config.md#properties)**: Added support to surface collections other than Express collections.

### Documentation

- Added a new comprehensive [Mobile Web Support Overview](../concepts/mobile-web-support-overview.md) concept guide that covers implementing creative workflows on mobile devices, including configuration options, best practices, and troubleshooting guidance for cross-platform compatibility.

## [4.35.15] 2025-09-18

### Documentation

- Added a new [Concept guide](../concepts/tethering.md) that covers the **Workflow Tethering** details—the possibility to chain multiple workflows together to create a more complex experience.
- Added a new comprehensive [Workflow Tethering tutorial](../tutorials/workflow-tethering.md) which builds on the Concept guide and provides a more practical example of how to implement two of the most common workflow tethering patterns: Generate Image → Edit Image and Edit Image → Full Editor.

## [4.34.27] 2025-09-01

### Added

- **`AUTO` content type**: Added the `AUTO` option to [`ImageContentType`](../../v4/shared/src/types/panel-settings-types/enumerations/image-content-type.md) that allows the system to automatically determine the most appropriate content type based on the prompt and context.

## [4.34.26] 2025-08-28

### Fixed

- Removed the `ImageColorStyle`, `ImageCompositionStyle`, and `ImageLightingStyle` enumerations from the `CCEverywhere.TextToImageAppConfig.panelSettings` property.

### Documentation

- Added a new [Edit Image tutorial](../tutorials/edit-image.md) that covers the implementation details of the new Edit Image v2 features.

## [4.32.26] 2025-08-07

### Added

#### Enhanced Panel Settings for Generate Image

- **[`CCEverywhere.TextToImageAppConfig.panelSettings`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#panelsettings)**: Added comprehensive panel settings configuration to allow fine-grained control over image generation parameters. They are available for both Generate Image v1 and v2 and include:
  - [`PanelSettings`](../../v4/shared/src/types/panel-settings-types/interfaces/panel-settings.md): Container interface for all panel settings.
  - [`StyleSetting`](../../v4/shared/src/types/panel-settings-types/interfaces/style-setting.md): Configuration for artistic styles with support for multiple style categories.
  - [`ContentTypeSetting`](../../v4/shared/src/types/panel-settings-types/interfaces/content-type-setting.md): Setting for content type selection (photo, graphic, art).
- **[`CCEverywhere.TextToImageAppConfig.hideFeedbackMenu`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#hidefeedbackmenu)**: Added option to hide feedback menu in header bar.
- **[`CCEverywhere.TextToImageAppConfig.isPromptSafe`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#ispromptsafe)**: Added a callback to check if a prompt is safe for image generation. This allows developers to implement their own additional prompt moderation logic.
- **[`CCEverywhere.TextToImageAppConfig.promptInputPlaceholder`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#promptinputplaceholder)**: Added placeholder text configuration for prompt input field (Generate Image v2 only).

Both the [Generate Image tutorial](../tutorials/generate-image.md) and the [Concept Guide](../concepts/generate-image-v2.md) have been updated to reflect the new updates.

#### New Style Enumerations for Advanced Image Customization

Added comprehensive style enumerations to provide granular control over image generation aesthetics:

- [`ImageContentType`](../../v4/shared/src/types/panel-settings-types/enumerations/image-content-type.md): Primary content types (photo, graphic, art)
- [`ImageThemeStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-theme-style.md): 15 artistic themes including concept art, pixel art, 3D, hyper-realistic, cartoon, and more
- [`ImageTechniqueStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-technique-style.md): 12 artistic techniques from painting and sketching to watercolor and linocut
- `ImageLightingStyle`: five lighting options including backlighting, dramatic light, golden hour, studio light, and low lighting
- `ImageCompositionStyle`: seven composition styles for camera angles and framing
- [`ImageEffectStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-effect-style.md): nine visual effects including bokeh, fisheye, neon, and bioluminescent
- `ImageColorStyle`: six color palette options from black & white to vibrant and pastel colors
- [`ImageMovementStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-movement-style.md): 12 artistic movements including steampunk, synthwave, cyberpunk, and baroque
- [`ImageMaterialStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-material-style.md): nine material simulations from claymation to marble sculpture
- [`ImageConceptStyle`](../../v4/shared/src/types/panel-settings-types/enumerations/image-concept-style.md): six conceptual moods for emotional tone
- [`ImageStyleId`](../../v4/shared/src/types/panel-settings-types/type-aliases/image-style-id.md): Union type combining all available style options

#### Enhanced User Experience Features

- **[`CCEverywhere.EditImageAppConfig.inlineTOUConsent`](../../v4/shared/src/types/module/app-config-types/interfaces/edit-image-app-config.md#inlinetouconsent)**: Added inline Terms of Use consent configuration.

#### Export Configuration Enhancements

- **[`PublishButtonGroup`](../../v4/shared/src/types/export-config-types/interfaces/publish-button-group.md)**: New publish button group interface for better export organization.

## 2025-07-11

### Documentation

- Added a new comprehensive [Generate Image tutorial](../tutorials/generate-image.md) that covers the implementation details of the new Generate Image v2 features, including the Custom Community Wall.

### Enhancements

- The API Reference (v4) has been improved to better document some Type Aliases that were notoriously difficult to find (for example, the [`Asset`](../../v4/shared/src/types/asset-types/type-aliases/asset.md))

## [4.30.13] 2025-06-20

### Maintenance release

## [4.29.22] 2025-05-28

### Added

#### Unlocked new Edit Image v2 experience

- [**`CCEverywhere.module.editImage()`**](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md): Introduced a [new Edit Image v2 experience](../concepts/edit-image-v2.md), rearchitected to deliver significantly improved performance and a better user experience.

  **Key Features:**
  - **Reduced load times** in the range of 35% to 50%.
  - **Reduced memory consumption** by 35%.
  - **New modular UI** with improved user experience and implementation of the new Adobe Spectrum 2 design system.

  The new Edit Image v2 experience is available now, with no additional configuration required. Check out our [Edit Image v2](../concepts/edit-image-v2.md) page to learn more.

#### Custom Community Wall

- [**`CCEverywhere.TextToImageAppConfig.communityWallConfig`**](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Added a new `communityWallConfig` property to allow host applications to **populate the Community Wall with custom images** instead of Firefly's default assets.

  Please refer to the [this section](../concepts/generate-image-v2.md#custom-community-wall) of the Generate Image v2 page for the implementation details.

#### New APIs

- Two new properties to the `AppConfig` object to control "Show margins" and "Show bleed" behavior have been added:
  - [`CCEverywhere.EditorAppConfig.showPageMargin`](../../v4/shared/src/types/editor/app-config-types/interfaces/base-editor-app-config.md#properties)
  - [`CCEverywhere.EditorAppConfig.showBleedArea`](../../v4/shared/src/types/editor/app-config-types/interfaces/base-editor-app-config.md#properties)
- The PDF file type has been deprecated in the [`AppConfig.allowedFileTypes`](../../v4/shared/src/types/module/app-config-types/interfaces/edit-image-app-config.md#properties) property for the Edit Image v2 experience. If a PDF is passed anyway, it's converted to a PNG.

### Documentation

- Enhanced [Editor Customization](../concepts/appconfig.md) concept guide with configuration options (`assetCollection`, `showPageMargin`, `showBleedArea`), improved structure, comprehensive use cases and examples, and implementation guidance.

## [4.28.19] 2025-05-05

### Added

- [`CCEverywhere.BaseEditorAppConfig.assetCollection`](../../v4/shared/src/types/editor/app-config-types/interfaces/base-editor-app-config.md#properties): A new optional `assetCollection` property (string, the collection's URN) has been added to allow asset collection to filtering support in the Editor.
- [`CCEverywhere.Callbacks.onIntentChange`](../../v4/shared/src/types/callbacks-types/interfaces/callbacks.md#properties): A new optional `onIntentChange` callback has been added to allow host applications to listen to the intent change event in the Editor; for example, when user navigates from one design workflow to another.
- Performance improvements and bug fixes.

## [4.26.5] 2025-04-11

### Added

- [`CCEverywhere.BaseEditorAppConfig.analyticsData`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): A new optional `analyticsData` property has been added to the `AppConfig` interface. This enables host applications to supply analytics-related information to the module. In particular, clients can specify the `hostAppTrigger` value to indicate the user action within the host application that launched the module (e.g., `add-image`, `replace-image`, `gmail`, etc.).
- Added `clientCtaLocation` and `workflowLoadCompleted` optional property as part of Cancel event from the SDK.
- Various performance improvements and bug fixes.

## [4.22.9] 2025-03-12

### Added

- Added support for [Firefly Custom Models](../concepts/generate-image-v2.md#custom-firefly-models) in the new Generate Image V2 experience (Enterprise users only). When enabled, a Custom Firefly Models dropdown will appear above all other generation options, allowing you to select the desired model.

## [4.21.17] 2025-02-27

### Added

#### Unlocked new Generate Image V2 experience

- [**`CCEverywhere.TextToImageAppConfig.appVersion`**](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Introduced a new enhanced UI in the Generate Image Module, configurable using `appVersion` in `AppConfig`.
  - When set to `"2"`, users can access the updated interface and features.
  - By default, this property is set to `"1"`, displaying the older experience.

**Key Features:**

- **Enhanced User Interface**: Redesigned with a new Carousel and Grid view.
- **Community Wall**: An endless collection of generated images with prompts for users to select from.
- **Fast Mode**: Generates images faster with lesser details, suitable for simple topics, backgrounds, illustrations, and close portraits.
- **Improved Prompt Bar**: Includes prompt suggestions for a better user experience.
- **Rich Previews**: Provides a more interactive and engaging preview experience.
- **And more!**

**Configurations available in `CCEverywhere` after enabling the new UI:**

- [`TextToImageAppConfig.thumbnailOptions`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Options to be displayed on the thumbnail.
- [`TextToImageAppConfig.editDropdownOptions`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Options for the Edit dropdown.
- [`TextToImageAppConfig.publishConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Configuration for the Publish action.
- [`TextToImageAppConfig.fastModeConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Configuration for enabling or disabling fast mode default state.
- [`TextToImageAppConfig.featureConfig`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): Configuration for enabling or disabling specific features.

#### Concept guide for Generate Image V2

Added a new [Concept Guide](../concepts/generate-image-v2.md) for Generate Image V2, detailing all the features of the new version and providing examples on how to enable each feature.

#### Demo app updates for Generate Image V2

Updated the [Demo App](https://demo.expressembed.com/) to showcase the Generate Image V2 feature. To use the new feature:

- Navigate to **Generative** -> **Generate image** -> **Next**
- In the Configuration options, Select generate image version as V2.

[![Demo App](./images/demo-app.png)](https://demo.expressembed.com/)

- Select all the options you need and click **Create with Adobe Express**

#### Support for `pdfPrint`

- Added support for `pdfPrint` in `allowedExportFileTypes` to `appConfig` in addition to the existing `allowedFileTypes`.

### Bug Fixes

Fixed loader CSS for frictionless experience.

## [4.20.46] 2025-02-18

### Bug Fixes

- Fixed the support for Video `blob` and `base64` asset inputs for the [`Editor.createWithAsset()`](../../v4/sdk/src/workflows/3p/editor-workflow/classes/editor-workflow.md#createwithasset) method.
- **Temporary Revert**: we are temporarily removing support for presigned [`URL`](../../v4/shared/src/types/asset-types/type-aliases/url-asset.md) as the [`datatype`](../../v4/shared/src/types/asset-types/enumerations/asset-data-type.md) for a video [`asset`](../../v4/shared/src/types/asset-types/interfaces/asset-base.md) in `createWithAsset()` due to an internal issue. We will update the changelog once a fix is implemented.

## [4.19.22] 2025-01-31

### Enhancements

- Added a new [Embed SDK Developer Journey](../index.md#embed-sdk-developer-journey) map to help developers navigate the resources available at different stages of their integration.
- Added a new [Troubleshooting](../troubleshooting/express-unavailable-error.md) guide to help developers fix the "Adobe Express is Unavailable" error, also covering the "Missing Referrer Header" error and the proper use of wildcards for domain's allow-listing.
- Various small improvements and fixes across the documentation.

### Added

- [`CCEverywhere.ExportConfig.EditFurtherIntent`](../../v4/shared/src/types/export-config-types/enumerations/edit-further-intent.md): Added two new intents in the Edit Image module, `INSERT_OBJECT` and `REMOVE_OBJECT`. Either can be preconfigured to run automatically when the module loads.
- Added coverage for the [Asset](../../v4/shared/src/types/asset-types/index.md) type.
- Various performance improvements and bug fixes.

## [4.18.14] 2025-01-09

### Added

- [`CCEverywhere.TextToImagePublishParams.prompt`](../../v4/shared/src/types/publish-params-types/interfaces/text-to-image-publish-params.md): in a `createImageFromText()` module, the prompt used to generate the image is now available in the `onPublish` callback.

## [4.17.33] 2024-12-16

### Enhancements

- Added a comprehensive [error code guide](../concepts/error-handling.md) for managing errors, ensuring the host application developers and end-users can navigate issues efficiently and effectively.

### Added

- [`CCEverywhere.appConfig.imageDimensions`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): in a `createImageFromText()` module, the aspect ratio with which assets are generated and exported can be passed as a parameter via `appConfig`.

## [4.16.11] - 2024-11-18

### Enhancements

- [`CCEverywhere.appConfig.imageStyleReference`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): in a `createImageFromText()` module, assets can be passed as style reference from host application via `appConfig`.
- [`CCEverywhere.appConfig.imageCompositionReference`](../../v4/shared/src/types/module/app-config-types/interfaces/text-to-image-app-config.md#properties): in a `createImageFromText()` module, assets can be passed as composition reference from host application via `appConfig`.

### Bug Fixes

- Video Quick Action: Animate from Audio Iframe was not allowing microphone access.

## [4.15.19] - 2024-10-09

### Enhancements

- Redesigned the entire [SDK Reference](../../v4/index.md) section, providing full APIs coverage.
- Added a V3 to V4 [Migration Guide](../concepts/migration-v3-v4.md).

### Added

- `CCEverywhere.ExportConfig.ENABLED_BUTTON`: Added a new style in export option, any button can be made always enabled from the launch of the iframe by passing `uiType:enabled-button`
- `CCEverywhere.ExportConfig.DOWNLOAD_ALL`: Added Export options target as `"Download_all"` to download all the images, applicable only for text to image.
- `CCEverywhere.createImageFromText.appConfig.imageDimensions`: In the `appConfig` of `createImageFromText`, included `imageDimensions` to define the dimensions for the images users can generate. This parameter accepts the size in pixels and the corresponding aspect ratio. When specified, users will be limited to generating images to the provided aspect ratio.

## [4.14.23] - 2024-09-23

### Enhancements

- Redesigned the Information Architecture, to make it easier for developers to find the information they need.
- Updated the [Submission and Review](../review/index.md) and [Quickstart](../quickstart/index.md) Guides.
- Added a new [Tutorials](../tutorials/index.md) section with two tutorials.

## [4.14.23] - 2024-09-05

### Added

- Added support for Blobs to the list of supported data types for an Asset in `DocConfig`. Clients can now pass a blob or file object in place of `base64` or `url`.

## [4.4.15] - 2024-04-02

### Added

- `CCEverywhere.terminate`: We have added the terminate API to SDK v4. Once it is called, performing any action should fail with error SDK_NOT_INITIALIZED unless SDK is initialized again.
- Added [z-index](../../reference/types/index.md#containerconfig) support for the root container.

## [4.2.30] - 2024-03-14

### Breaking Changes

- `callbacks` are no longer set in the `initialize` method
- Every API now accepts `appConfig`. Callbacks are now part of `appConfig`.

## [4.2.29] - 2024-03-14

### Breaking Changes

- `callbacks` are now set in the `initialize` method
- `ExportOptions` has changed and new "continue editing" buttons are available
- `ccEverywhere.createDesign()` has now been broken into `ccEverywhere.editor.create()` and `ccEverywhere.editor.createWithAsset()`
- `ccEverywhere.editDesign()` is now `ccEverywhere.editor.edit()`
- `ccEverywhere.openQuickAction()` is now `ccEverywhere.quickAction.convertToJPEG()` (each of the different actions has its own API now)

### Added

- We have added modules to the SDK. Modules are contextual mini-editing experiences. We currently offer:
  - Generate Image module: `ccEverywhere.module.createImageFromText()`
  - Edit Image module: `ccEverywhere.module.editImage()`
- Delayed login is now available.

## [3.10.13] - 2023-11-06

### Enhancements

1. [CreateInputParams.canvasSize](../../reference/types/index.md#canvasaspectid): Added support for new layouts.
   - NoteHeaderImage
   - LineAdSmall
   - LineAdSquare
   - LineAdVertical
   - LineRichMenuLarge
   - LineRichMenuSmall
   - LineRichMessage
2. [CreateInputParams.templateType](../../reference/types/index.md#templatetype): Added support for some template types.
   - note-header-image
   - line-ad-small
   - line-ad-square
   - line-ad-vertical
   - line-rich-menu-large
   - line-rich-menu-small
   - line-rich-message

### Added

- Generate QR Code: This new image quick action allows users to create custom QR code for any given URL. The quick action id for this is 'generate-qr-code'. We support Save to Host and Download options for the asset.
- Caption With Video: This new video quick action allows users to add captions to their videos. Users can upload videos with audio tracks and captions will be generated by Adobe Express. Does not work on videos which do not have any voiceover. The quick action id for this is 'caption-video'.

## [3.8.11] - 2023-08-25

### Enhancements

- `ConfigParams.skipBrowserSupportCheck`: By default, this property is set to false and users will encounter an "Unsupported Browser" page when launching a design flow. When this property is configured to true and the browser is not supported, calling `initialize()` will **not** result in an error.

## [3.7.14] - 2023-08-15

### Added

- ExportButton.accent: The variant option 'cta' has been replaced with 'accent'. Both 'cta' and 'accent' work the same but the support for 'cta' is deprecated as per Spectrum guidelines.
- We will not support the following two quick actions: Reverse Video and Change Speed
- Added a new video quick action: Animate From Audio. This allows users to create a character animation by choosing a character from the given list of characters, adding a backdrop and then recording a speech.

### Breaking Changes

- ExportButton.id is now a required property on native buttons

## [3.6.16] - 2023-08-06

### Enhancements

- CreateOutputParams.allowedFileTypes: We now support the following four file types: image/png, image/jpeg, application/pdf and video/mp4. Client apps will now be able to restrict the export options shown to end users by passing the relevant file type in allowedFileTypes property. This is also relevant of mixed media.
- EditOutputParams.allowedFileTypes: We now support the following four file types: image/png, image/jpeg, application/pdf and video/mp4. Client apps will now be able to restrict the export options shown to end users by passing the relevant file type in allowedFileTypes property. This is also relevant of mixed media.

### Added

- Video Export: Users will now be able to export assets as MP4 files. In order to do this, there must be a video asset added in the canvas to see the option in the export options dropdown for custom buttons. Pass video/mp4 option in allowedFileTypes.
- Mixed Media Support: Users will be able to download mixed media assets. In case they have added an image in one page and video in another, they will now be able to see JPG + MP4 or PNG + MP4 in the export options dropdown for custom buttons.Pass image/jpeg, image/png and video/mp4 option in allowedFileTypes.

## [2.0.8] - 2023-02-02

### Added

- Browser compatibility checker: Now the SDK will check for browser compatibility during initialization.
- New default method `terminate()` allows you to terminate an active instance of CCEverywhere. This method will return false if there is no active CCEverywhere instance.
- Google YOLO will work for both the full editor and quick actions. If the user is not signed in, the YOLO prompt will be shown to users. If the user has multiple Google accounts, they can select from a list.
  - If the user has an Adobe account associated with Google ID, the user is signed in.
  - If the user does not have an Adobe account associated with the Google ID, a new Adobe account will be created for the user using their Google ID.
  - User can choose to dismiss the YOLO modal and continue with delayed login.
  - Redirect URI is no longer being used.

### Breaking Changes

- `initialize()` method is now async. This is the main API used for initializing the SDK. It will return a promise with a CCEverywhere object which can be used to call other APIs in the SDK.

## [1.5.4] - 2022-12-16

### Added

- Enabled "Logged Out" experience for image and video quick actions

### Bug Fixes

- Fixed the problem with the editor iFrame not auto-closing post publish (for the scenario when the editor is launched from image quick actions via "Customize in Express" workflow)
- Fixed an issue related to pre-caching of resources for the editor

### Known Issues

- Currently, the "Customize in Express" workflow from the "Remove Background" image quick action is not working. The fix will be deployed in a future version.

## [1.4.10] - 2022-11-14

### Added

- Delayed Login experience in the full editor.
  - With this release of the SDK, we are enabling users to launch the full editor without having to log in first. The user can sign in 1) once the Adobe Express iFrame launches, or 2) continue to work on the document until they decide to publish/save -- at which point they would be prompted to sign in. The delayed login experience is available out-of-the-box with this version of the SDK and developers do not have to make any changes to enable this experience.
- "Create from Image" workflow.
  - Users can now create from an image instead of a blank canvas. This workflow works with the delayed login experience. To use this workflow, partners will need to enable the host application to use it.

## [1.3.11] - 2022-08-24

### Added

- SDK bundled for browsers, hosted on Adobe CDN.
- Welcome Screen before the Single User Sign In screen appears.
- Ability to log out from the full editor loaded in the iFrame.

### Bug Fixes

- Signing-in from the welcome screen, subsequent to a sign-out, successfully launches the full editor iFrame.

### Known Issues

- Opening asset in the full editor, subsequent to performing an image quick action, and saving the asset doesn't close the iFrame automatically. This will be fixed in the next release.
- When a quick action is performed and the resulting asset is opened in a full editor: after the user makes changes and saves it the asset is saved outside of the designated project folder in the user's Adobe Express account.

## [1.1.0] - 2022-04-09

### Enhancements

- Scrim view background color is now configurable.
- Redirect URI can now be provided as input during initialization.
- `appVersion` and `platformCategory` are now optional arguments.
- In dev environments, SDK is now able to read and override the base URL from the client's window object.
- API provided to easily identify the SDK version running in browser or host apps.
- Update Content will now be displayed in 100% of the area of the client div, instead of appearing with scrollbars.
- Adobe IMS related enhancements.

### Bug Fixes

- When `parentElementId` is supplied, the dimensions of the parent container display Scrim view instead of Viewport.
- QA loader screen can be now set to the darkest theme.
- iFrame now loads successfully on Safari even if pop-up blocker settings are enabled.
- Enhanced error handling for failure to launch iFrame for quick action and full editor.
- Full editor iFrame now honoring 0 border radius value.
