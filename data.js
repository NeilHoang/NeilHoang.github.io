// All site content lives here. Edit this file to update the portfolio.
// Each text field is either a plain string (same in both languages) or { en, vi }.
window.SITE = {
  ui: {
    "nav.experience": { en: "Experience", vi: "Kinh nghiệm" },
    "nav.projects": { en: "Projects", vi: "Dự án" },
    "nav.skills": { en: "Skills", vi: "Kỹ năng" },
    "nav.education": { en: "Education", vi: "Học vấn" },
    "nav.contact": { en: "Contact", vi: "Liên hệ" },
    "hero.eyebrow": { en: "Full-Stack Developer · AI/LLM Integration · 4+ years", vi: "Full-Stack Developer · Tích hợp AI/LLM · 4+ năm" },
    "hero.lede": {
      en: "Full-Stack Developer with 4+ years: AI/LLM integration in production, Laravel, FastAPI and Node.js on the backend, React and Vue.js on the frontend. Based in Da Nang — ready to relocate to Ho Chi Minh City.",
      vi: "Full-Stack Developer với hơn 4 năm kinh nghiệm: tích hợp AI/LLM trong môi trường production, backend Laravel, FastAPI, Node.js và frontend React, Vue.js. Đang ở Đà Nẵng — sẵn sàng chuyển vào TP.HCM làm việc."
    },
    "hero.cv": { en: "Download CV", vi: "Tải CV" },
    "sec.experience": { en: "Experience", vi: "Kinh nghiệm" },
    "sec.projects": { en: "Freelance Projects", vi: "Dự án Freelance" },
    "sec.skills": { en: "Technical Skills", vi: "Kỹ năng kỹ thuật" },
    "sec.education": { en: "Education", vi: "Học vấn" },
    "footer.top": { en: "Back to top ↑", vi: "Lên đầu trang ↑" },
    "footer.loc": { en: "Da Nang → Ho Chi Minh City", vi: "Đà Nẵng → TP.HCM" },
    "lang.switch": { en: "Tiếng Việt", vi: "English" },
    "now": { en: "Now", vi: "Nay" }
  },

  experience: [
    {
      company: "Kaopiz Software",
      role: { en: "Full-Stack Developer – AI Integration", vi: "Full-Stack Developer – Tích hợp AI" },
      period: "Jan 2026 – @now",
      projects: [
        {
          name: "AI Code Review System (part of SDLC Kit)",
          meta: { en: "Full-stack developer, team of 4–6", vi: "Full-stack developer, team 4–6 người" },
          period: "Jan 2026 – @now",
          desc: {
            en: "AI code review bot for Bitbucket and GitLab, live since Jan 2026: reviews each PR against its Jira ticket and posts inline findings.",
            vi: "Bot review code bằng AI cho Bitbucket và GitLab, chạy production từ 01/2026: review từng PR dựa trên ticket Jira tương ứng và để lại nhận xét ngay trên code."
          },
          stack: ["Node.js", "Python", "Claude Agent SDK", "Cursor SDK", "LLM APIs", "Bitbucket API"],
          bullets: [
            {
              en: "Team result: the system has caught <b>14,358</b> real bugs before merge, <b>993</b> of them security issues, across <b>18,243</b> PRs from <b>400+</b> developers.",
              vi: "Kết quả của team: hệ thống đã phát hiện <b>14.358</b> lỗi thật trước khi merge, trong đó <b>993</b> lỗi bảo mật, trên <b>18.243</b> PR từ <b>400+</b> developer."
            },
            {
              en: "Developed the review pipeline: parse code diffs, orchestrate LLM calls concurrently, and post structured, actionable comments directly on the Bitbucket pull request.",
              vi: "Phát triển pipeline review: phân tích diff, điều phối các lệnh gọi LLM song song và đăng nhận xét có cấu trúc, áp dụng được ngay trên pull request Bitbucket."
            },
            {
              en: "Built a configurable admin panel (UI and API) supporting <b>multiple LLM providers</b>, with model and provider set per project.",
              vi: "Xây dựng trang quản trị (giao diện và API) hỗ trợ <b>nhiều nhà cung cấp LLM</b>, cấu hình model và provider riêng cho từng dự án."
            },
            {
              en: "Wired review triggers into the developer workflow: a comment or tag on the pull request starts a review automatically.",
              vi: "Gắn việc review vào luồng làm việc của developer: chỉ cần comment hoặc tag trên pull request là review tự chạy."
            }
          ]
        },
        {
          name: { en: "Cryptocurrency Platform", vi: "Nền tảng tiền mã hoá" },
          period: "Jan 2026 – @now",
          desc: {
            en: "Backend and frontend features for a cryptocurrency platform.",
            vi: "Phát triển tính năng backend và frontend cho một nền tảng tiền mã hoá."
          },
          stack: ["PHP", "Laravel", "React.js", "MySQL"],
          bullets: [
            {
              en: "Developed RESTful APIs, database operations and business logic for cryptocurrency-related features, plus responsive frontend screens.",
              vi: "Phát triển RESTful API, thao tác cơ sở dữ liệu và nghiệp vụ cho các tính năng liên quan đến tiền mã hoá, cùng giao diện frontend responsive."
            },
            {
              en: "Handled debugging, system maintenance and backend performance optimization.",
              vi: "Phụ trách debug, bảo trì hệ thống và tối ưu hiệu năng backend."
            }
          ]
        }
      ]
    },
    {
      company: "Remote Startup",
      role: "Full-Stack Developer",
      period: "Mar 2025 – Dec 2025",
      projects: [
        {
          name: "Kanban & Backlog Management App",
          period: "Mar 2025 – Dec 2025",
          desc: {
            en: "Project management app with sprint planning, task prioritization and real-time team collaboration.",
            vi: "Ứng dụng quản lý dự án với lập kế hoạch sprint, sắp xếp độ ưu tiên công việc và cộng tác nhóm theo thời gian thực."
          },
          stack: ["Python", "FastAPI", "WebSockets", "Redis", "AWS S3", "Docker"],
          bullets: [
            {
              en: "Built the backend with FastAPI: sprint planning, task prioritization, and background tasks for data import/export.",
              vi: "Xây dựng backend bằng FastAPI: lập kế hoạch sprint, ưu tiên công việc và tác vụ nền để import/export dữ liệu."
            },
            {
              en: "Implemented <b>WebSockets</b> for real-time collaboration between team members.",
              vi: "Triển khai <b>WebSockets</b> cho cộng tác thời gian thực giữa các thành viên."
            },
            {
              en: "Developed a Python crawling system that fetches and updates content from multiple sources automatically.",
              vi: "Phát triển hệ thống crawl bằng Python, tự động lấy và cập nhật nội dung từ nhiều nguồn."
            },
            {
              en: "Handled image optimization and storage on AWS S3, with Redis caching; deployed on AWS in a Dockerized environment.",
              vi: "Tối ưu và lưu trữ ảnh trên AWS S3, cache bằng Redis; triển khai lên AWS bằng Docker."
            }
          ]
        }
      ]
    },
    {
      company: "NAL Solution · Da Nang",
      role: "Full-Stack Engineer",
      period: "Feb 2022 – Mar 2025",
      projects: [
        {
          name: "Backlog Bot",
          meta: { en: "Python Engineer, team of ~10", vi: "Python Engineer, team ~10 người" },
          period: "May 2024 – Mar 2025",
          desc: {
            en: "Data collection and analytics service for Jira/Backlog tickets, Google Drive and Gmail.",
            vi: "Dịch vụ thu thập và phân tích dữ liệu từ ticket Jira/Backlog, Google Drive và Gmail."
          },
          stack: ["Python", "FastAPI", "Scrapy", "BeautifulSoup", "PostgreSQL", "MongoDB", "AWS Lambda", "Google APIs", "Swagger"],
          bullets: [
            {
              en: "Built Python crawlers (Scrapy, BeautifulSoup) that scrape <b>10,000+</b> Jira/Backlog tickets daily.",
              vi: "Xây dựng crawler Python (Scrapy, BeautifulSoup) thu thập <b>10.000+</b> ticket Jira/Backlog mỗi ngày."
            },
            {
              en: "Stored data in PostgreSQL with tuned indexing, bringing analytics queries under <b>100 ms</b>.",
              vi: "Lưu dữ liệu trên PostgreSQL với index được tối ưu, đưa truy vấn phân tích xuống dưới <b>100 ms</b>."
            },
            {
              en: "Built FastAPI REST APIs with OAuth2.0 and documented <b>50+</b> endpoints with Swagger/OpenAPI.",
              vi: "Xây dựng REST API bằng FastAPI với OAuth2.0, tài liệu hoá <b>50+</b> endpoint bằng Swagger/OpenAPI."
            },
            {
              en: "Integrated Google APIs for Drive and Gmail data collection, with AWS Lambda functions for processing.",
              vi: "Tích hợp Google API để thu thập dữ liệu Drive và Gmail, xử lý bằng AWS Lambda."
            }
          ]
        },
        {
          name: "E-Learning Platform",
          meta: { en: "Full-Stack Engineer, team of 10–15", vi: "Full-Stack Engineer, team 10–15 người" },
          period: "Jan 2023 – Dec 2024",
          desc: {
            en: "Video learning platform with online quizzes, built in an Agile/Scrum team.",
            vi: "Nền tảng học qua video kèm bài kiểm tra trực tuyến, phát triển theo Agile/Scrum."
          },
          stack: ["Laravel 10", "Node.js", "Vue.js 3", "MySQL", "AWS S3", "CloudFront", "FFmpeg"],
          bullets: [
            {
              en: "Implemented adaptive bitrate streaming (360p/720p/1080p) with FFmpeg, cutting buffering by <b>65%</b>.",
              vi: "Triển khai adaptive bitrate streaming (360p/720p/1080p) bằng FFmpeg, giảm buffering <b>65%</b>."
            },
            {
              en: "Delivered video globally via CloudFront + S3 at <b>&lt;500 ms</b> latency for <b>500+</b> concurrent users.",
              vi: "Phân phối video toàn cầu qua CloudFront + S3 với độ trễ <b>&lt;500 ms</b> cho <b>500+</b> người dùng đồng thời."
            },
            {
              en: "Built a dynamic quiz system with <b>1,000+</b> randomized questions and anti-cheating measures (time limits, tab-switch detection).",
              vi: "Xây dựng hệ thống quiz với <b>1.000+</b> câu hỏi ngẫu nhiên và chống gian lận (giới hạn thời gian, phát hiện chuyển tab)."
            },
            {
              en: "Secured API access across <b>10+</b> user roles with JWT and Laravel Policies.",
              vi: "Phân quyền API cho <b>10+</b> vai trò người dùng bằng JWT và Laravel Policies."
            }
          ]
        },
        {
          name: { en: "CRM System", vi: "Hệ thống CRM" },
          meta: "Full-Stack Engineer",
          period: "Feb 2022 – Mar 2023",
          desc: {
            en: "Customer relationship management web application with automated email campaigns.",
            vi: "Ứng dụng web quản lý quan hệ khách hàng với chiến dịch email tự động."
          },
          stack: ["Laravel 9", "CakePHP", "Node.js", "React.js", "MySQL", "Redis", "AWS SES", "AWS Lambda", "Docker", "Bitbucket Pipelines"],
          bullets: [
            {
              en: "Built a queued email service with AWS SES and Laravel Horizon sending <b>50,000+</b> emails/day at <b>99.9%</b> deliverability, with real-time open/click tracking via S3 and Lambda logs.",
              vi: "Xây dựng dịch vụ gửi email qua hàng đợi với AWS SES và Laravel Horizon, gửi <b>50.000+</b> email/ngày, tỉ lệ đến <b>99,9%</b>, theo dõi mở/click theo thời gian thực qua log S3 và Lambda."
            },
            {
              en: "Set up Dockerized dev/staging/prod environments with CI/CD on Bitbucket Pipelines.",
              vi: "Dựng môi trường dev/staging/prod bằng Docker với CI/CD trên Bitbucket Pipelines."
            },
            {
              en: "Implemented role-based API permissions for <b>10+</b> user roles with JWT and Laravel Policies.",
              vi: "Phân quyền API theo vai trò cho <b>10+</b> loại người dùng bằng JWT và Laravel Policies."
            },
            {
              en: "Added S3/CloudFront media delivery and CloudWatch/Sentry monitoring.",
              vi: "Phân phối media qua S3/CloudFront và giám sát bằng CloudWatch/Sentry."
            }
          ]
        }
      ]
    }
  ],

  projects: [
    {
      name: { en: "Corporate Website & Sales System", vi: "Website doanh nghiệp & hệ thống bán hàng" },
      meta: { en: "Solo", vi: "Làm một mình" },
      period: "Mar 2025 – Jan 2026",
      desc: {
        en: "Multilingual company website with online sales, payments and service booking: <b>5</b> languages, <b>50+</b> SKUs, bank transfer / QR / cart payments, automated email and SMS.",
        vi: "Website công ty đa ngôn ngữ kèm bán hàng, thanh toán và đặt lịch dịch vụ: <b>5</b> ngôn ngữ, <b>50+</b> sản phẩm, thanh toán chuyển khoản / QR / giỏ hàng, email và SMS tự động."
      },
      stack: ["Laravel 11", "MySQL", "Tailwind CSS", "GSAP", "AWS S3", "CloudWatch", "Sentry"]
    },
    {
      name: { en: "Online Comic Reading Platform", vi: "Nền tảng đọc truyện tranh online" },
      meta: { en: "Solo", vi: "Làm một mình" },
      period: "Mar 2025 – Jan 2026",
      desc: {
        en: "Comic reading site fed by automated multi-source crawlers, with real-time crawl notifications, an admin for chapters and images, and a responsive reader.",
        vi: "Trang đọc truyện được cập nhật bởi crawler tự động từ nhiều nguồn, có thông báo crawl thời gian thực, trang quản trị chương/ảnh và giao diện đọc responsive."
      },
      stack: ["Laravel", "Redis", "Pusher", "Laravel Echo", "AWS S3"]
    }
  ],

  skills: [
    { group: "AI / LLM", items: ["Claude Agent SDK", "Cursor SDK", "LLM API integration", "Multi-model orchestration", "Prompt-driven code review", "Multi-provider LLM setups"] },
    { group: { en: "Languages", vi: "Ngôn ngữ" }, items: ["PHP", "Python", "JavaScript", "TypeScript"] },
    { group: "Frameworks", items: ["Laravel", "CakePHP", "FastAPI", "Scrapy", "BeautifulSoup", "Node.js", "React.js", "Vue.js", "Tailwind CSS"] },
    { group: { en: "Data", vi: "Dữ liệu" }, items: ["PostgreSQL", "MySQL", "MongoDB", "Redis"] },
    { group: { en: "Infrastructure", vi: "Hạ tầng" }, items: ["Docker & Compose", "AWS EC2", "S3", "IAM", "RDS", "ECS", "Lambda", "CloudFront", "SES", "SQS", "CloudWatch", "RabbitMQ", "GitLab CI/CD", "GitHub Actions", "Jenkins", "Bamboo", "Bitbucket Pipelines", "Prometheus", "Grafana", "Sentry"] },
    { group: { en: "Practice", vi: "Thực hành" }, items: ["RESTful API design", "OAuth2.0 / JWT", "RBAC", "Swagger / OpenAPI", "WebSockets", "Queues & async jobs", "FFmpeg", "Git", "Jira", "Agile / Scrum"] }
  ],

  education: [
    {
      school: "CodeGym",
      period: "2019 – 2020",
      detail: { en: "PHP Bootcamp · Graduated", vi: "Khoá PHP Bootcamp · Đã tốt nghiệp" }
    }
  ]
};
