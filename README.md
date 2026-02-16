# Food Order Bill Splitter

A stateless web application that calculates fair cost distribution for shared food delivery orders.

## ✨ New Features (v2.0)

### 📤 Share & Export
- **WhatsApp Integration**: Share bill summary directly to WhatsApp
- **Native Share**: Use your device's share menu (mobile)
- **Copy to Clipboard**: Quick copy for desktop users
- **Formatted Output**: Clean, readable text format

### 👥 Shared Items
- **Split Dishes**: Mark items as shared between multiple people
- **Equal Division**: Automatically splits cost equally
- **Visual Indicators**: See who's sharing what
- **Smart Calculation**: Handles complex sharing scenarios

### ⚡ Quick Templates
- **Save Participants**: One-click save of your regular group
- **Quick Add**: Instantly add saved participants
- **Persistent**: Templates saved across sessions
- **Easy Management**: Delete unwanted templates anytime

## Features

- ✅ Split bills among multiple participants
- ✅ **NEW: Share items between participants**
- ✅ **NEW: Save and reuse participant templates**
- ✅ **NEW: Share bill via WhatsApp or other apps**
- ✅ Proportional distribution of fees (tax, delivery, service)
- ✅ Proportional distribution of discounts/promos
- ✅ Support for percentage or fixed fees/discounts
- ✅ Real-time calculation as you type
- ✅ Mobile-first responsive design
- ✅ No database - completely stateless
- ✅ localStorage for convenience
- ✅ Accurate rounding for IDR currency
- ✅ iOS zoom prevention

## Getting Started

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## How to Use

### Basic Flow
1. **Add Participants**: Click "+" or use "⚡ Quick Add" for saved participants
2. **Add Items**: For each participant, add their food items with prices and quantities
3. **Share Items** (Optional): Click 👥 on items to share between multiple people
4. **Add Fees**: Enter tax (percentage or fixed), delivery fee, and optional service fee
5. **Add Discount**: Enter any promo or discount (percentage or fixed)
6. **View Results**: Click "View Bill" to see the breakdown
7. **Share**: Use WhatsApp or Share button to send to your group

### Advanced Features

#### Sharing Items
- Click the 👥 button next to any item
- Select which participants will share it
- Cost splits equally among selected people
- Perfect for pizzas, appetizers, desserts

#### Using Templates
- Add participants as usual
- Click "💾 Save" to save them as templates
- Next time, click "⚡ Quick Add" to instantly add them
- Great for regular friend groups or family

#### Sharing Bills
- After viewing bill, click "WhatsApp" for instant sharing
- Or click "Share" to use your device's share menu
- Desktop users: automatically copies to clipboard

## Calculation Logic

The app uses proportional allocation with support for shared items:

### Basic Calculation
1. Calculate each participant's subtotal (including shared items)
2. Calculate participant ratio = participant subtotal / order subtotal
3. Allocate fees proportionally: participant's fee = total fee × participant ratio
4. Allocate discount proportionally: participant's discount = total discount × participant ratio
5. Final amount = subtotal + allocated fees - allocated discount

### Shared Items
- When an item is marked as shared, its cost is divided equally
- Each participant pays: item cost / number of people sharing
- Shared items are included in subtotal for proportional fee calculation
- Example: $30 pizza shared by 3 people = $10 each

## Technology Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Testing**: Jest + React Testing Library
- **Property Testing**: fast-check (planned)
- **Storage**: localStorage for templates and last order

## Project Structure

```
bill-splitter/
├── app/
│   ├── page.tsx              # Main page component
│   ├── layout.tsx            # Root layout with metadata
│   └── globals.css           # Global styles
├── components/
│   ├── OrderInputForm.tsx    # Input form with templates & shared items
│   └── ResultsDisplay.tsx    # Results display with share functionality
├── lib/
│   ├── calculation.ts        # Calculation engine (supports shared items)
│   ├── validation.ts         # Input validation
│   ├── storage.ts            # localStorage helpers
│   └── templates.ts          # Template management
└── types/
    └── index.ts              # TypeScript type definitions
```

## Example

### Simple Split
**Order:**
- Alice orders: Burger (30,000 IDR)
- Bob orders: Pizza (60,000 IDR)
- Delivery fee: 15,000 IDR

**Calculation:**
- Order subtotal: 90,000 IDR
- Alice's ratio: 30,000 / 90,000 = 1/3
- Bob's ratio: 60,000 / 90,000 = 2/3
- Alice pays: 30,000 + (15,000 × 1/3) = 35,000 IDR
- Bob pays: 60,000 + (15,000 × 2/3) = 70,000 IDR
- Total: 105,000 IDR ✓

### With Shared Items
**Order:**
- Alice orders: Burger (30,000 IDR)
- Bob orders: Pizza (60,000 IDR) - **Shared with Alice**
- Delivery fee: 15,000 IDR

**Calculation:**
- Alice's subtotal: 30,000 + (60,000 / 2) = 60,000 IDR
- Bob's subtotal: 60,000 / 2 = 30,000 IDR
- Order subtotal: 90,000 IDR
- Alice's ratio: 60,000 / 90,000 = 2/3
- Bob's ratio: 30,000 / 90,000 = 1/3
- Alice pays: 60,000 + (15,000 × 2/3) = 70,000 IDR
- Bob pays: 30,000 + (15,000 × 1/3) = 35,000 IDR
- Total: 105,000 IDR ✓

## Documentation

- **[FEATURE_GUIDE.md](./FEATURE_GUIDE.md)**: Detailed guide for all features
- **[IMPROVEMENTS_SUMMARY.md](./IMPROVEMENTS_SUMMARY.md)**: Technical implementation details
- **[CHANGELOG.md](./CHANGELOG.md)**: Version history and changes

## License

MIT
