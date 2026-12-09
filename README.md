# Cover Page Generator

A lightweight, single-file web application for creating A4 academic cover pages for **Lab Reports**, **Assignments**, and **Group Assignments** directly in the browser.

**Live Demo:** https://coverassignmentuni.vercel.app

## Features
- **Document Types:** Supports Lab Report, Assignment, and Group Assignment layouts with optional *"Submitted to"* / *"Submitted by"* labels.
- **Live A4 Preview:** Real-time scaled preview with placeholder dimming and local browser persistence (`localStorage`).
- **Multiple Export Options:** Download directly as PDF (`jsPDF`), export as a Word (`.doc`) document, or use **Print / Save as PDF** (recommended for non-English text).
- **Student Preset Sharing:** Generate a `#ready-...` shareable link or a standalone preset HTML file so students only fill in their name and ID.
- **Optional Watermark Logo:** Upload a PNG or JPG logo to display faded behind the cover page.

## Tech Stack
- HTML5, CSS3, Vanilla JavaScript (single-file `index.html`)
- [jsPDF](https://github.com/parallax/jsPDF) for client-side PDF generation
- Hosted on Vercel

## Usage
1. Open the [Live App](https://coverassignmentuni.vercel.app) or `index.html` in a modern browser.
2. Select the document type and fill in course, faculty, student/group, and university details.
3. Export via **Download PDF**, **Download Word**, or **Print / Save as PDF**.
