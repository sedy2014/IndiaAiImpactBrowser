
export interface SpeakerRecord {
  name: string;
  organization: string;
  role: string;
  linkedin: string;
  bio: string;
  country: string;
  sector: 'Government' | 'Academia' | 'Industry' | 'Startup' | 'NGO';
}

export const SPEAKER_DB: Record<string, SpeakerRecord> = {
  "Satya Nadella": {
    name: "Satya Nadella",
    organization: "Microsoft",
    role: "Chairman and CEO",
    linkedin: "https://www.linkedin.com/in/satyanadella",
    bio: "Chairman and CEO of Microsoft. Leading AI-first transformation.",
    country: "USA",
    sector: "Industry"
  },
  "Sam Altman": {
    name: "Sam Altman",
    organization: "OpenAI",
    role: "CEO",
    linkedin: "[Linkedin Not available]",
    bio: "CEO and co-founder of OpenAI. Led ChatGPT launch.",
    country: "USA",
    sector: "Industry"
  },
  "Bill Gates": {
    name: "Bill Gates",
    organization: "Gates Foundation",
    role: "Chair",
    linkedin: "https://www.linkedin.com/in/williamhgates",
    bio: "Co-chair Gates Foundation, Microsoft co-founder.",
    country: "USA",
    sector: "NGO"
  },
  "Jensen Huang": {
    name: "Jensen Huang",
    organization: "NVIDIA",
    role: "Founder and CEO",
    linkedin: "https://www.linkedin.com/in/jensenhuang",
    bio: "Founder and CEO of NVIDIA. Global leader in AI hardware.",
    country: "USA",
    sector: "Industry"
  },
  "Rajesh Subramanian": {
    name: "Rajesh Subramanian",
    organization: "FedEx",
    role: "President and CEO",
    linkedin: "https://www.linkedin.com/in/rajeshsubramaniam1",
    bio: "President and CEO of FedEx Corporation.",
    country: "USA",
    sector: "Industry"
  },
  "Naveen Tewari": {
    name: "Naveen Tewari",
    organization: "InMobi",
    role: "Founder and CEO",
    linkedin: "https://in.linkedin.com/in/naveentewari",
    bio: "Founder & CEO InMobi Group. Built India's first unicorn.",
    country: "India",
    sector: "Startup"
  },
  "Sanjeev Bikhchandani": {
    name: "Sanjeev Bikhchandani",
    organization: "Info Edge India",
    role: "Founder",
    linkedin: "https://in.linkedin.com/in/sanjeev-bikhchandani-501261",
    bio: "Founder of Info Edge (naukri.com). Padma Shri recipient.",
    country: "India",
    sector: "Industry"
  },
  "Kiran Mazumdar-Shaw": {
    name: "Kiran Mazumdar-Shaw",
    organization: "Biocon",
    role: "Chairperson",
    linkedin: "https://in.linkedin.com/in/kmazumdarshaw",
    bio: "Chairperson Biocon Group. Pioneer of biotechnology.",
    country: "India",
    sector: "Industry"
  },
  "Jayant Chaudhary": {
    name: "Jayant Chaudhary",
    organization: "Government of India",
    role: "Minister of Skill Development",
    linkedin: "https://www.linkedin.com/in/jayantchaudharyrld",
    bio: "Minister of State for Skill Development.",
    country: "India",
    sector: "Government"
  },
  "Jitin Prasada": {
    name: "Jitin Prasada",
    organization: "Government of India",
    role: "Minister of State MeitY",
    linkedin: "https://in.linkedin.com/in/jitin-prasada-61b35b313",
    bio: "Minister of State GoI.",
    country: "India",
    sector: "Government"
  },
  "Abhishek Singh": {
    name: "Abhishek Singh",
    organization: "Government of India",
    role: "Additional Secretary MeitY",
    linkedin: "https://in.linkedin.com/in/abhisheksinghias",
    bio: "DG NIC & Additional Secretary MeitY.",
    country: "India",
    sector: "Government"
  },
  "Kavita Bhatia": {
    name: "Kavita Bhatia",
    organization: "IndiaAI Mission",
    role: "Chief Operating Officer",
    linkedin: "https://www.linkedin.com/in/kavita-bhatia-7b0a8b23",
    bio: "COO IndiaAI Mission.",
    country: "India",
    sector: "Government"
  },
  "Prof. Santanu Chaudhury": {
    name: "Prof. Santanu Chaudhury",
    organization: "IIT Delhi",
    role: "Professor",
    linkedin: "https://in.linkedin.com/in/santanu-chaudhury-6558235",
    bio: "Professor IIT Delhi.",
    country: "India",
    sector: "Academia"
  },
  "Prof. Gokul Krishnan": {
    name: "Prof. Gokul Krishnan",
    organization: "IIT Madras",
    role: "Professor CeRAI",
    linkedin: "https://in.linkedin.com/in/gokul-s-krishnan-437a7654",
    bio: "Senior Research Scientist CeRAI.",
    country: "India",
    sector: "Academia"
  },
  "Dr. Ponnurangam Kumaraguru": {
    name: "Dr. Ponnurangam Kumaraguru",
    organization: "IIIT Hyderabad",
    role: "Professor",
    linkedin: "https://in.linkedin.com/in/ponguru",
    bio: "Professor CS IIIT Hyderabad.",
    country: "India",
    sector: "Academia"
  },
  "Prof. Stuart Russell": {
    name: "Prof. Stuart Russell",
    organization: "UC Berkeley",
    role: "Professor",
    linkedin: "https://www.linkedin.com/in/stuartjonathanrussell",
    bio: "Professor CS UC Berkeley.",
    country: "USA",
    sector: "Academia"
  },
  "Dame Wendy Hall": {
    name: "Dame Wendy Hall",
    organization: "University of Southampton",
    role: "Professor",
    linkedin: "https://uk.linkedin.com/in/wendy-hall-1a6b3a1a",
    bio: "Web Science pioneer.",
    country: "UK",
    sector: "Academia"
  },
  "Carl Skau": {
    name: "Carl Skau",
    organization: "World Food Programme",
    role: "Deputy Executive Director",
    linkedin: "https://it.linkedin.com/in/carl-skau",
    bio: "Deputy Executive Director WFP.",
    country: "Italy",
    sector: "NGO"
  },
  "Rishi Sunak": {
    name: "Rishi Sunak",
    organization: "United Kingdom",
    role: "Former Prime Minister",
    linkedin: "https://uk.linkedin.com/in/rishi-sunak",
    bio: "Former UK PM 2022-2024.",
    country: "UK",
    sector: "Government"
  },
  "Mira Murati": {
    name: "Mira Murati",
    organization: "OpenAI",
    role: "CTO",
    linkedin: "https://www.linkedin.com/in/miramurati",
    bio: "CTO of OpenAI.",
    country: "USA",
    sector: "Industry"
  }
};
