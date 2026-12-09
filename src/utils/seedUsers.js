require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/database");
const User = require("../models/user");

const MALE_FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan",
  "Krishna", "Ishaan", "Shaurya", "Atharv", "Kabir", "Rohan", "Karthik",
  "Siddharth", "Pranav", "Nikhil", "Rahul", "Vikram", "Varun", "Kunal",
  "Harsh", "Yash", "Dev", "Aniket", "Gaurav", "Tushar", "Manish", "Abhishek"
];

const FEMALE_FIRST_NAMES = [
  "Aadhya", "Ananya", "Diya", "Isha", "Kavya", "Meera", "Neha", "Pooja",
  "Priya", "Riya", "Sanya", "Shruti", "Sneha", "Tanvi", "Vidya", "Zoya",
  "Nandini", "Aditi", "Aishwarya", "Bhavna", "Chitra", "Deepika", "Gauri",
  "Hina", "Jhanvi", "Kriti", "Mansi", "Niharika", "Pallavi", "Radhika"
];

const LAST_NAMES = [
  "Sharma", "Verma", "Patel", "Reddy", "Nair", "Iyer", "Kulkarni", "Deshmukh",
  "Joshi", "Gupta", "Agarwal", "Mehta", "Shah", "Rao", "Menon", "Pillai",
  "Banerjee", "Chatterjee", "Mukherjee", "Bose", "Das", "Mishra", "Tiwari",
  "Pandey", "Chauhan", "Rajput", "Yadav", "Jain", "Bhat", "Shetty"
];

const CITIES = [
  "Bengaluru", "Pune", "Hyderabad", "Mumbai", "Delhi NCR", "Chennai",
  "Ahmedabad", "Kochi", "Jaipur", "Indore", "Chandigarh", "Kolkata"
];

const ROLES = [
  "Full-stack engineer", "Backend architect", "Frontend specialist",
  "DevOps & cloud builder", "AI/ML engineer", "Systems programmer",
  "Mobile app developer", "Platform engineer", "Open-source contributor",
  "Product-minded developer"
];

const BIO_TEMPLATES = [
  "{role} based in {city}. Shipping fast APIs, clean UIs, and side projects on weekends.",
  "{role} from {city}. Obsessed with low-latency systems, developer tooling, and good coffee.",
  "{role} working out of {city}. Looking to collaborate on SaaS, devtools, or hackathon builds.",
  "{role} in {city}. Building scalable web apps and experimenting with distributed systems.",
  "{role} living in {city}. Passionate about clean architecture, testing, and mentoring juniors."
];

const SKILLS_POOL = [
  "React", "Node.js", "TypeScript", "JavaScript", "MongoDB", "PostgreSQL",
  "Next.js", "Express", "Python", "FastAPI", "Django", "Go", "Rust",
  "Docker", "Kubernetes", "AWS", "Redis", "GraphQL", "Tailwind CSS",
  "Java", "Spring Boot", "C++", "Flutter", "React Native", "Git", "Linux",
  "Kafka", "Terraform", "Prisma", "tRPC"
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickSkills(count) {
  const shuffled = [...SKILLS_POOL].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function seedUsers(count = 100) {
  await connectDB();
  console.log("Connected to MongoDB...");

  const hashedPassword = await bcrypt.hash("PairUp@1234", 10);
  const timestamp = Date.now().toString().slice(-5);
  const usersToInsert = [];

  for (let i = 1; i <= count; i++) {
    const isFemale = i % 2 === 0;
    const gender = i % 25 === 0 ? "others" : isFemale ? "female" : "male";
    const firstName = isFemale
      ? pick(FEMALE_FIRST_NAMES)
      : pick(MALE_FIRST_NAMES);
    const lastName = pick(LAST_NAMES);
    const age = 20 + (i % 15);
    const city = pick(CITIES);
    const role = pick(ROLES);
    const about = pick(BIO_TEMPLATES)
      .replace("{role}", role)
      .replace("{city}", city);
    const skills = pickSkills(3 + (i % 4)); // 3 to 6 skills

    const portraitFolder = isFemale ? "women" : "men";
    const portraitId = (i % 90) + 1;
    const photoUrl = `https://randomuser.me/api/portraits/${portraitFolder}/${portraitId}.jpg`;

    const emailId = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${timestamp}.${i}@pairup.dev`;

    usersToInsert.push({
      firstName,
      lastName,
      emailId,
      password: hashedPassword,
      age,
      gender,
      photoUrl,
      about,
      skills,
    });
  }

  const inserted = await User.insertMany(usersToInsert, { ordered: false });
  console.log(`Successfully inserted ${inserted.length} dummy Indian developer users.`);
  await mongoose.connection.close();
}

seedUsers(100).catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.connection.close();
  process.exit(1);
});
