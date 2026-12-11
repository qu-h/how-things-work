type Localized = { vi: string; en: string };

type Lesson = {
  id: string;
  title: Localized;
  description: Localized;
};

type Course = {
  id: string;
  title: Localized;
  description: Localized;
  module: Localized;
  prerequisites: Localized;
  lessons: Lesson[];
};

// A02 fixtures. The catalog supplies both route parameters and visible links.
export const courses: Course[] = [
  {
    id: "electronics",
    title: { vi: "Điện tử", en: "Electronics" },
    description: { vi: "Khám phá điện áp, dòng điện và cách các mạch hoạt động.", en: "Explore voltage, current, and how circuits work." },
    module: { vi: "Mạch điện cơ bản", en: "Circuit fundamentals" },
    prerequisites: { vi: "Đại số cơ bản", en: "Basic algebra" },
    lessons: [{
      id: "ohms-law",
      title: { vi: "Định luật Ohm", en: "Ohm’s law" },
      description: { vi: "Tìm hiểu mối liên hệ giữa điện áp, dòng điện và điện trở.", en: "Explore the relationship between voltage, current, and resistance." },
    }],
  },
  {
    id: "databases",
    title: { vi: "Cơ sở dữ liệu", en: "Databases" },
    description: { vi: "Tìm hiểu cách hệ thống lưu trữ và tìm kiếm dữ liệu.", en: "Learn how systems store and retrieve data." },
    module: { vi: "Chỉ mục", en: "Indexes" },
    prerequisites: { vi: "Cấu trúc dữ liệu cơ bản", en: "Basic data structures" },
    lessons: [{
      id: "btree-index",
      title: { vi: "Chỉ mục B-tree", en: "B-tree index" },
      description: { vi: "Theo dõi cách cây tìm đường đến một khóa.", en: "Trace how a tree locates a key." },
    }],
  },
  {
    id: "networking",
    title: { vi: "Mạng máy tính", en: "Networking" },
    description: { vi: "Theo dõi dữ liệu trên đường qua Internet.", en: "Follow data as it travels over the internet." },
    module: { vi: "Lớp ứng dụng", en: "Application layer" },
    prerequisites: { vi: "Kiến thức cơ bản về Internet", en: "Basic knowledge of the internet" },
    lessons: [{
      id: "dns-resolution",
      title: { vi: "Phân giải DNS", en: "DNS resolution" },
      description: { vi: "Tìm hiểu cách máy tính tìm địa chỉ IP từ tên miền.", en: "See how computers look up IP addresses from domain names." },
    }],
  },
  {
    id: "security",
    title: { vi: "An toàn thông tin", en: "Security" },
    description: { vi: "Tìm hiểu cách bảo vệ dữ liệu khi trao đổi.", en: "Learn how data is protected in transit." },
    module: { vi: "Mật mã cơ bản", en: "Cryptography fundamentals" },
    prerequisites: { vi: "Kiến thức cơ bản về Internet", en: "Basic knowledge of the internet" },
    lessons: [{
      id: "public-key",
      title: { vi: "Mật mã khóa công khai", en: "Public-key cryptography" },
      description: { vi: "Khám phá vai trò của khóa công khai và khóa riêng.", en: "Explore the roles of public and private keys." },
    }],
  },
  {
    id: "software-design",
    title: { vi: "Thiết kế phần mềm", en: "Software design" },
    description: { vi: "Tìm hiểu cách tổ chức mã dễ thay đổi.", en: "Explore how to organize code that is easy to change." },
    module: { vi: "Mẫu thiết kế", en: "Design patterns" },
    prerequisites: { vi: "Lập trình hướng đối tượng cơ bản", en: "Basic object-oriented programming" },
    lessons: [{
      id: "observer-pattern",
      title: { vi: "Mẫu Observer", en: "Observer pattern" },
      description: { vi: "Theo dõi cách các đối tượng nhận thông báo thay đổi.", en: "Trace how objects receive change notifications." },
    }],
  },
];

export const lessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ course, lesson })));
