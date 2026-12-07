# Atomic Design

UI components in `apps/web/src/components/` are organized into:
- `atoms/`: Smallest building blocks (`Button`, `Badge`, `Card`, `Icon`, `Typography`, `Image`, `Avatar`, `Loader`, `Divider`, `CountdownDigit`).
- `molecules/`: Composed controls (`NavigationItem`, `Countdown`, `SponsorCard`, `PatronCard`, `GalleryCard`, `TimelineItem`, `PrizeCard`, `FAQItem`, `SocialLinks`).
- `organisms/`: Complete page sections (`Navbar`, `Hero`, `About`, `CountdownSection`, `Gallery`, `Patrons`, `Sponsors`, `Prizes`, `Team`, `Timeline`, `FAQ`, `Contact`, `BackgroundMusic`, `LoadingScreen`, `Footer`).
- `templates/`: Page layouts (`MainLayout`, `AdminLayout`, `RemoteLayout`).
