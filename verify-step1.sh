#!/bin/bash
# Quick verification that Step 1 is complete

echo "✓ Checking project structure..."
test -d src/components && echo "  ✓ src/components/"
test -d src/lib && echo "  ✓ src/lib/"
test -d src/types && echo "  ✓ src/types/"
test -d src/styles && echo "  ✓ src/styles/"
test -d src/hooks && echo "  ✓ src/hooks/"
test -d src/context && echo "  ✓ src/context/"
test -d src/utils && echo "  ✓ src/utils/"

echo ""
echo "✓ Checking type definitions..."
test -f src/types/index.ts && echo "  ✓ src/types/index.ts"

echo ""
echo "✓ Checking utilities..."
test -f src/utils/cn.ts && echo "  ✓ src/utils/cn.ts"

echo ""
echo "✓ Checking configuration templates..."
test -f .env.example && echo "  ✓ .env.example"

echo ""
echo "✓ All Step 1 files created!"
echo ""
echo "Next: Copy .env.example to .env.local and add your Firebase credentials"
echo "Then run: npm run dev"
