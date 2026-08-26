#!/bin/bash
cd "$(dirname "$0")"

if ! command -v node &> /dev/null; then
  echo ""
  echo "لازم تثبت Node.js الأول عشان البرنامج يشتغل."
  echo "روح لموقع https://nodejs.org وحمّل النسخة LTS وثبتها، بعدين شغّل الملف ده تاني."
  echo ""
  read -p "اضغط Enter للخروج..."
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo ""
  echo "جاري تجهيز البرنامج لأول مرة، ممكن ياخد دقيقة أو اتنين..."
  npm install
  if [ $? -ne 0 ]; then
    echo "حصلت مشكلة في التجهيز. تأكد من اتصالك بالإنترنت وجرب تاني."
    read -p "اضغط Enter للخروج..."
    exit 1
  fi
fi

echo "جاري فتح البرنامج..."
npm start
