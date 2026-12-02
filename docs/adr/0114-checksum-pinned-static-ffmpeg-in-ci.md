# 0114 - CI uses a checksum-pinned static ffmpeg (#181, 3 Dec 2026)

- **Context:** The R21 decision (`docs/DECISIONS.md`) took ffmpeg from the system package in the Docker image and CI.
  On 2 Dec the Ubuntu apt mirror timed out in CI and failed the required `verify` job.
- **Decision:** CI downloads one static ffmpeg 8.1.3 build (month-end release `autobuild-2026-11-30-12-45` of
  FFmpeg-Builds) and checks its sha256, in `.github/actions/setup-ffmpeg`. This replaces apt in CI only; the Docker
  image still installs Debian's package.
- **Alternatives:** `AnimMouse/setup-ffmpeg` (cannot pin the binary: it downloads the rolling `latest` release); more
  apt retries (same mirror).
- **Consequences:** CI (8.1) and the Docker image (7.1) differ, so a failure specific to 7.1 could pass CI. Upstream
  keeps month-end builds for two years; if the release is removed or replaced, the step fails.
- **Reversibility:** High; restore the apt step in the four jobs.
- **Tests:** none added; the existing server video tests run on this build.
