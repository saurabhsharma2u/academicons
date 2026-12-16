---
name: Icon request
description: Request a new icon or an update to an existing one
title: ''
labels: enhancement
body:
  - type: input
    attributes:
      label: Organisation name
    validations:
      required: true
  - type: input
    attributes:
      label: Website
  - type: textarea
    attributes:
      label: Scope
      description: Briefly explain why you think this organisation should be added to ScholarIcons.
  - type: checkboxes
    attributes:
      label: Technical checks
      description: Confirm each point. If the last two cannot be confirmed, the logo is unlikely to be added.
      options:
        - label: The organisation uses a logo/icon of appropriate dimensions (roughly square).
        - label: The icon can be reduced to monochrome.
        - label: A vector file (e.g. SVG, EPS, AI) or a PDF with the vector file embedded can be provided or linked to.
    validations:
      required: true
