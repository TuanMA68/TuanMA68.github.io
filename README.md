# TUAN MA — VFX, Motion Design & Game Animation Portfolio

Personal portfolio website hosted on GitHub Pages (`https://tuanma68.github.io`), inspired by the minimalist editorial style of [ravie.co](https://www.ravie.co/).

## Google Drive Naming Convention (Quy ước đặt tên trên Google Drive)

The site parses your Google Drive `Portfolio` folder automatically using the following convention:

- **Folder Name** → **Client Name** (Tên khách hàng)
- **File Name** → `<Project Name>\<Project Description>.<ext>` (cũng hỗ trợ dấu `/` nếu hệ điều hành không cho đặt `\`)

### Example (Ví dụ)
```text
Portfolio/
└── Build Studio/
    └── Build Hone Outsmart\one of pj i make for game to marketing in socia media.mp4
```

Displays on the website as:
- **Title:** `Build Studio: Build Hone Outsmart`
- **Description:** `one of pj i make for game to marketing in socia media`

Supported media formats: `.mp4`, `.mov`, `.webm`, `.gif` (Photoshop `.psd`/`.psb` files are automatically ignored).

## Updating Projects (Cách cập nhật dự án mới)

You have two options:

1. **Zero-setup (Manifest):** Add or update entries in `data/projects.json` with the Google Drive file ID, filename, and folder path.
2. **Automatic Live Sync from Google Drive:** Create a free Google Cloud API key (restricted to the Google Drive API and your `tuanma68.github.io` domain) and paste it into `driveApiKey` inside `js/config.js`. Whenever you upload or rename a video in your public Google Drive folder, the website will update automatically without redeploying!
