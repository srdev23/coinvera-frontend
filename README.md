# SPL TOKEN PRICE API SERVICE PLATFORM

## VIDEO

## FEATURE
- Login/Register
- Create new API key
- Upgrade plan
- Connect wallet and pay with crypto
- User management

## How to run

1. Clone the repo
2. Run `npx pnpm install` to install dependencies
3. Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
MONGODB_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_jwt_secret_key

# Email Configuration
EMAIL_SERVER_HOST=your_smtp_host
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your_email_username
EMAIL_SERVER_PASSWORD=your_email_password
EMAIL_FROM=noreply@yourdomain.com

# Payment Configuration
# Set to 'enabled' or 'disabled' to control payment method availability
NEXT_PUBLIC_PAYMENT_CONNECT_WALLET=enabled
NEXT_PUBLIC_PAYMENT_MANUAL_WALLET=enabled

# Other Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
```

4. Run `npm run build` to build the project
5. Run `npm start` to start the server
6. Open `http://localhost:3000` in your browser

## Payment Method Configuration

The platform supports two payment methods that can be individually enabled or disabled:

- **Connect Wallet** (`NEXT_PUBLIC_PAYMENT_CONNECT_WALLET`): Allows users to connect their crypto wallet and pay directly
- **Manual Transfer** (`NEXT_PUBLIC_PAYMENT_MANUAL_WALLET`): Allows users to manually transfer cryptocurrency to provided wallet addresses

Set each variable to either `enabled` or `disabled` to control which payment methods are available to users.

## Auther
- [Github](https://github.com/btcoin23)
- [Telegram](https://t.me/Btc0in23)