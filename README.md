# AI Receipt Tracker

AI-powered receipt processing application built with React, TypeScript, n8n, OpenAI Vision, Google Drive, and Google Sheets.


## 🎥 Demo

Loom: https://www.loom.com/share/a786cc3849a54f15a43afb50d907dc57

## Problem

Parents often need to separate child-related expenses from other household purchases. Manually reviewing receipts and recording expenses can be repetitive and time-consuming.

## Solution

Upload a receipt image and automatically:

1. Store the original receipt in Google Drive
2. Organize receipts by year and month
3. Extract receipt items using OpenAI Vision
4. Review and mark child-related purchases
5. Save structured data to Google Sheets

## Features

- Receipt image upload
- HEIC to JPG conversion
- OpenAI Vision receipt extraction
- Google Drive integration
- Automatic year/month folder organization
- Google Sheets integration
- Child-related expense tracking
- Mobile-friendly UI

## Architecture

React Frontend
↓
n8n Webhook
↓
Google Drive
↓
OpenAI Vision
↓
Google Sheets

## Tech Stack

Frontend
- React
- TypeScript
- Vite

Automation
- n8n

AI
- OpenAI Vision

Storage
- Google Drive
- Google Sheets

## Future Improvements

- AI-powered child-related recommendations
- Expense categorization
- Monthly spending dashboard
- Budget tracking