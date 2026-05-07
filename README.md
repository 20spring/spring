

# English Learning Mini Program

An English learning WeChat Mini Program (微信小程序) built with vanilla JavaScript, featuring multiple choice questions, study materials, user management, and an admin dashboard.

## Features

- **User Authentication** - Login/registration system
- **Multiple Choice Questions** - English quiz with question bank
- **Study Platform** - Learning materials and resources
- **Error Book** - Track and review incorrect answers
- **User Center** - Personal dashboard and settings
- **Admin Dashboard** - Manage users and records

## Project Structure

```
English/
├── app.js              # App entry point
├── app.json           # App configuration
├── app.wxss           # App global styles
├── project.config.json
├── package-lock.json
├── pages/
│   ├── admin/         # Admin management page
│   ├── ai/            # AI assistant page
│   ├── changepassword/# Password change page
│   ├── danxuan/       # Multiple choice questions
│   ├── denglu/        # Login page
│   ├── errorbook/     # Error book page
│   ├── shouye/        # Home page
│   ├── study/         # Study page
│   └── usercenter/    # User center page
└── image/             # Images and icons
```

## Getting Started

### Prerequisites

- WeChat Developer Tools
- WeChat Mini Program account

### Installation

1. Clone the repository
2. Import project in WeChat Developer Tools
3. Configure your AppID
4. Deploy to WeChat

## Usage

1. Register/Login to access learning features
2. Select a study module from the home page
3. Complete multiple choice questions
4. Review errors in the error book
5. Update profile in user center

## Tech Stack

- JavaScript (Vanilla)
- WeChat Mini Program Framework
- Cloud Base (Cloud Development)

## License

MIT License