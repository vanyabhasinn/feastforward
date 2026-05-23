# Food Donation & Distribution Web App - Design Guidelines

## Design Approach

**Hybrid Approach:** Material Design principles with inspiration from food delivery apps (DoorDash, Uber Eats) and civic tech platforms (NextDoor). This combines trust-building visual warmth with the efficiency needed for real-time coordination.

**Core Principles:**
- Approachable and trustworthy: Build confidence in donors and recipients
- Action-oriented: Clear CTAs and status indicators throughout
- Location-aware: Map integration as a first-class design element
- Role clarity: Distinct visual patterns for each user type

---

## Typography

**Font Stack:**
- Primary: 'Inter' (Google Fonts) - UI elements, body text
- Headings: 'Poppins' (Google Fonts) - hero, section titles

**Hierarchy:**
- Hero headline: Poppins, 3xl-6xl (responsive), font-bold
- Section titles: Poppins, 2xl-4xl, font-semibold
- Card titles: Inter, lg-xl, font-semibold
- Body text: Inter, sm-base, font-normal
- Labels/metadata: Inter, xs-sm, font-medium

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16
- Tight spacing: p-2, gap-2 (chips, badges)
- Standard spacing: p-4, gap-4 (cards, forms)
- Section padding: py-12 to py-20 (mobile to desktop)
- Large spacing: mt-16, mb-20 (section breaks)

**Container Strategy:**
- Full-width sections: w-full with max-w-7xl mx-auto
- Dashboard content: max-w-6xl
- Forms: max-w-2xl
- Map containers: Full viewport height minus header

---

## Landing Page Structure

### Hero Section (80vh)
**Layout:** Full-bleed background image with centered overlay content
- Large hero image showing diverse people donating/receiving food
- Glassmorphic overlay card (backdrop-blur-md) with mission statement
- Centered headline + subheading + two-button CTA group
- Buttons with blurred backgrounds (backdrop-blur-sm) - primary and secondary styles

### Impact Stats Section
**Layout:** 4-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Large numerical displays with labels
- Icons from Heroicons (outline style)
- Stats: "Meals Donated", "Active Restaurants", "Volunteer Riders", "Partner NGOs"

### How It Works Section
**Layout:** 3-column alternating pattern
- Step-by-step illustration with numbered badges
- Icon + Title + Description cards
- Visual flow indicators between steps

### User Role Cards Section
**Layout:** 2x2 grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Role-specific cards: Restaurant, Donor, Rider, NGO
- Each with icon, title, brief description, "Register as [Role]" button
- Hover elevation effect

### Featured Partnerships/Trust Section
**Layout:** Single column, centered
- Logo grid of partner NGOs/restaurants (grid-cols-2 md:grid-cols-4)
- Testimonial carousel with photos

### CTA Section
**Layout:** Centered with supporting elements
- Large primary CTA button
- Secondary action link
- Small trust indicator text ("Join 5,000+ donors making a difference")

### Footer
**Layout:** 3-column grid (grid-cols-1 md:grid-cols-3)
- Column 1: Brand + mission snippet + social links (Font Awesome)
- Column 2: Quick links navigation
- Column 3: Newsletter signup + contact info

---

## Authentication Flows

**Forms Layout:**
- Centered card (max-w-md) on gradient background
- Role selector as segmented control at top
- Dynamic form fields based on selected role
- Input groups with icons (Heroicons)
- Full-width primary button at bottom
- "Already have an account?" toggle link

**Role-Specific Fields:**
- Restaurant: Business name, license number, cuisine type, operating hours
- Individual: Name, contact, preferred donation times
- Rider: Vehicle type, availability zones, ID verification
- NGO: Organization name, registration number, service area, capacity

---

## Dashboard Components

### Navigation
**Layout:** Top bar (desktop) + bottom navigation (mobile)
- Logo + user role badge + profile avatar (right-aligned)
- Mobile: 5-tab bottom navigation with icons + labels
- Active state: Filled icons with indicator

### Map Component
**Full-height map container:**
- Custom marker styling with Material Icons
- Info windows with donation cards (compact format)
- Zoom controls + user location button (floating)
- Filter chips overlay (top-right corner)

### Donation Cards
**Standard card pattern:**
- Image thumbnail (16:9 ratio, rounded-lg)
- Status badge (top-right corner overlay)
- Content: Title, quantity, expiry countdown, location preview
- Action button at bottom (role-specific)
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3

### Add Donation Form
**Multi-step layout:**
- Progress indicator at top (step 1/3 pattern)
- Image upload zone (drag-drop, large clickable area)
- Form fields in logical groups with clear labels
- Location picker: Map preview + autocomplete input
- Summary preview before submission

### Status Timeline
**Vertical timeline component:**
- Status nodes with icons (Heroicons)
- Connecting lines between nodes
- Timestamp + status label
- Active state highlighted

---

## Profile Pages

**Layout:** Two-column (sidebar + main content)
- Sidebar: Avatar, role badge, basic info, stats summary
- Main content: Tabbed interface (Profile Info, History, Settings)
- Donation history: Table view (desktop), card stack (mobile)
- Edit mode: Inline editing with save/cancel actions

---

## Component Library

**Buttons:**
- Primary: Rounded, medium padding, font-semibold
- Secondary: Outlined variant
- Text buttons for tertiary actions
- Icon buttons for maps/navigation

**Badges:**
- Status indicators: Small, rounded-full, uppercase text
- Role badges: Medium size, with icons

**Cards:**
- Elevated (shadow-md) with rounded corners (rounded-xl)
- Padding: p-4 to p-6
- Hover state: shadow-lg transition

**Inputs:**
- Medium height, rounded borders
- Icon prefix support (Heroicons)
- Clear error/success states
- Floating labels for better UX

**Modals:**
- Centered overlay with backdrop blur
- Max-width constraints (max-w-lg to max-w-2xl)
- Close button (top-right)
- Action buttons (right-aligned, button group)

---

## Images

**Hero Section:** Full-width background image showing:
- Diverse group of volunteers distributing food packages
- Warm, inviting atmosphere with natural lighting
- People smiling, community-focused scene
- Slight overlay gradient for text readability

**Donation Cards:** Food item photos
**Profile Avatars:** User/organization logos
**How It Works:** Illustrative icons or simple graphics showing the donation flow

---

## Responsive Behavior

**Breakpoints:**
- Mobile: Single column layouts, bottom navigation, stacked forms
- Tablet (md:): 2-column grids, side navigation option
- Desktop (lg:): 3-4 column grids, full feature set, split views

**Map Responsiveness:**
- Mobile: Full screen with collapsible bottom sheet for details
- Desktop: Split view (map + list)

---

## Accessibility

- All interactive elements keyboard navigable
- ARIA labels for map markers and status indicators
- Form inputs with clear labels and error messages
- Focus states visible and distinct
- Status conveyed through icons + text, not color alone