# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial project setup with React Native and Expo
- Expense tracking with category support
- Weekly budget management
- Savings goals tracking
- Bill reminders and payment tracking
- AI financial insights
- Notifications system
- Settings and user preferences
- Dark mode support (placeholder)

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [0.1.0] - 2024-01-XX

### Added
- Initial public release
- Complete feature set for personal finance management
- Database schema with SQLite
- Redux state management
- 8 main screens with full functionality
- Comprehensive documentation
- GitHub repository setup

---

## Versioning Format

### Version: X.Y.Z

- **X** (Major): Breaking changes, significant features
- **Y** (Minor): New features, backward compatible
- **Z** (Patch): Bug fixes, performance improvements

### Release Timeline

- **v0.1.0**: Initial MVP with core features
- **v0.2.0**: Testing, performance optimization
- **v1.0.0**: Production ready with cloud sync
- **v1.1.0**: Advanced analytics, reports
- **v2.0.0**: Multi-user, collaboration features

## Guidelines for Contributors

### When Adding Features
1. Update this file in your PR
2. Add entry under `[Unreleased]` → `Added`
3. Link to related GitHub issues if applicable

### When Fixing Bugs
1. Add entry under `[Unreleased]` → `Fixed`
2. Reference the issue number

### When Making Breaking Changes
1. Add entry under `[Unreleased]` → `Changed`
2. Prepare migration guide
3. Plan major version bump

Example PR to CHANGELOG.md:
```markdown
### Added
- Feature: Multi-currency support for expenses (#123)
- Export financial data to PDF (#124)
```

## Release Process

1. Create release branch: `git checkout -b release/v1.0.0`
2. Update version in `package.json`
3. Update `CHANGELOG.md` with release date
4. Commit: `git commit -m "Release v1.0.0"`
5. Tag: `git tag -a v1.0.0 -m "Version 1.0.0"`
6. Merge to main and develop branches
7. Deploy to App Store / Google Play

---

**Last Updated**: During project initialization
