#!/bin/bash

set -e

echo "🚀 EU Dropshipping Finder - Setup Script"
echo "========================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js not found. Please install Node.js 18+"
  exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js $NODE_VERSION detected"

# Check npm
if ! command -v npm &> /dev/null; then
  echo "❌ npm not found"
  exit 1
fi

echo "✅ npm ready"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Initialize database
echo ""
echo "🗄️  Initializing database..."
npm run init

# Create data directories
echo ""
echo "📁 Setting up directories..."
mkdir -p data reports

# Test run
echo ""
echo "🧪 Running test scan (limited)..."
echo "   This will take ~30 seconds..."

if npm run scan; then
  echo "✅ Test scan successful"
else
  echo "⚠️  Test scan had issues (this is okay for first run)"
fi

# Generate report
echo ""
echo "📊 Generating reports..."
npm run report

# Setup cron job
echo ""
echo "⏰ Setting up daily automation..."
echo ""
echo "Would you like to set up automatic daily scans at 06:00 CET?"
echo "(This requires adding to your crontab)"
echo ""
read -p "Setup cron job? (y/n) " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

  # Create cron wrapper script
  cat > "$SCRIPT_DIR/run-daily.sh" << 'CRON_SCRIPT'
#!/bin/bash
cd "$(dirname "$0")" || exit 1
source ~/.zshrc
npm run scan > /dev/null 2>&1
npm run report > /dev/null 2>&1
CRON_SCRIPT

  chmod +x "$SCRIPT_DIR/run-daily.sh"

  # Add to crontab (if not already there)
  CRON_JOB="0 6 * * * $SCRIPT_DIR/run-daily.sh"

  if (crontab -l 2>/dev/null | grep -q "eu-dropshipping"); then
    echo "✅ Cron job already exists"
  else
    (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -
    echo "✅ Cron job added: Daily scan at 06:00 CET"
  fi
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📖 NEXT STEPS:"
echo ""
echo "1. Review daily reports:"
echo "   ls reports/daily-*.md"
echo ""
echo "2. Check top candidates:"
echo "   cat reports/daily-$(date +%Y-%m-%d).md"
echo ""
echo "3. Manual scan anytime:"
echo "   npm run scan"
echo ""
echo "4. Full workflow (scan + report):"
echo "   npm start"
echo ""
echo "5. View database:"
echo "   sqlite3 data/products.db 'SELECT * FROM products LIMIT 5;'"
echo ""
echo "💡 Tips:"
echo "   - Check reports every morning for new products"
echo "   - Order samples for 'ORDER_SAMPLE' products immediately"
echo "   - Track sample quality in the database"
echo "   - Update product status as you validate"
echo ""
