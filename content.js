// The site's starting content. Once the admin panel has saved, the saved version is used instead.
const be = 'https://www.behance.net/gallery/';

const person = {
  name: 'Sakthi Poornima Parthiban',
  photo: 'img/portrait.webp',
  roleBig: 'UI/UX', roleSmall: 'Designer & Creative Thinker',
  strengths: ['User-centered design', 'Wireframes and prototypes', 'Visual branding'],
  line: 'Designing meaningful digital experiences through creativity, technology and user-centered thinking.',
  email: 'sakthipoornimaparthiban@gmail.com',
  phone: '8270011321',
  resume: 'https://zquwiywqbrpefiwwjiia.supabase.co/storage/v1/object/public/site-assets/resume-1797070242600.pdf',
  linkedin: 'https://www.linkedin.com/in/sakthi-poornima-14a889305',
  behance: 'https://www.behance.net/sakthipparthib',
  github: '',
  availability: 'Open to freelance opportunities and full-time positions',
};

const about = {
  lead: "I'm Sakthi Poornima Parthiban, a Computer Science and Engineering graduate and multidisciplinary digital designer passionate about creating meaningful digital experiences.",
  text: 'I have hands-on experience in UI/UX design, user research, wireframing, prototyping, interface design and visual communication.',
};

const experience = [
  { org: 'Zenthamizh Innovations', role: 'Visual & Digital Experience Designer', start: 'Oct 2026', end: 'Present', points: [
    'Social media creatives, promotional designs and digital branding materials.',
    'AI-powered promotional videos and creative content for digital campaigns.',
    'User interface designs with visual consistency and a user-focused approach.'] },
  { org: 'QADS', role: 'UI/UX Designer', start: 'Dec 2025', end: 'Aug 2026', highlight: '5–6 software UI projects and 2 live mobile applications', points: [
    'UX research, user flows, wireframes, high-fidelity designs and interactive prototypes.',
    'Collaboration with developers and stakeholders from design to implementation.'] },
];

const education = {
  schools: [
    { name: 'B.E. Computer Science and Engineering', place: 'Shanmuganathan Engineering College, Pudukottai', when: 'May 2026', score: 'CGPA 9.19 / 10' },
    { name: 'Higher Secondary Education', place: 'Karaikudi Maharishi Vidya Mandir Matric Hr. Sec. School, Karaikudi', when: 'Apr 2022', score: '86%' },
  ],
  certificates: [
    { name: 'Java Fullstack Training, Acaders', date: 'Dec 2025' },
    { name: 'Generative AI in Action, IBM SkillsBuild', date: 'Aug 2025' },
    { name: 'Automation Developer Associate Training, UiPath and ICT Academy', date: 'Jul 2025' },
    { name: 'Generative AI, Guvi', date: 'Sep 2024' },
  ],
};

const skills = [
  { name: 'Design', items: ['Figma', 'Canva', 'Adobe Illustrator', 'Adobe Photoshop'] },
  { name: 'Development', items: ['HTML', 'CSS', 'JavaScript', 'Java'] },
  { name: 'Other skills', items: ['AI Video creation', 'Content Writing', 'Branding', 'Ads Campaign'] },
];

const projects = [
  { image: 'img/happycart.jpg', title: 'HappyCart - White-label Retail & Delivery Platform', type: 'Mobile App Design', url: be + '253173023/HappyCart-Retail-Delivery-Ecosystem-UI-design' },
  { image: 'img/chettinadu.jpg', title: 'Chettinadu Kaivannam - Customized Product Experience', type: 'Mobile App Design', url: be + '256298855/Chettinadu-Kai-Vannam-Shop-Worldwide-Eat-Locally?platform=direct' },
  { image: 'img/virundhu.jpg', title: 'Namma Ooru Virundhu', type: 'Mobile App Design', url: be + '239994389/A-Restaurant-Menu-App-with-Traditional-UI' },
  { image: 'img/brewhouse.jpg', title: 'The Brew house - cafe landing page design', type: 'Web Design', url: be + '256442781/Cafe-Landing-page-design' },
  { image: 'img/tutornest.jpg', title: 'TutorNest', type: 'Mobile App Design', url: be + '240250491/Tutor-Nest-Design-that-connects-learners-and-tutors' },
  { image: 'img/sigmaa.jpg', title: 'Sigmaa Real estate web design', type: 'Web Design', url: be + '244948203/Sigmaa-Real-estate-web-design' },
  { image: 'img/peanutjoy.jpg', title: 'Peanut Joy E-Commerce Web design', type: 'Web Design', url: be + '244923945/Peanut-Joys-Ecommerce-web-Application-Design' },
  { image: 'img/fintrust.jpg', title: 'FinTrust', type: 'Mobile App Design', url: be + '240222269/FinTrust-A-Personalised-Budget-management-App' },
  { image: 'img/campusbites.jpg', title: 'CampusBites', type: 'Mobile App Design', url: be + '240228495/CampusBites-Skip-the-queue-Grab-the-taste' },
  { image: 'img/cartzy.jpg', title: 'Cartzy', type: 'Mobile App Design', url: be + '241284473/Cartzy-E-Commerce-App-design' },
  { image: 'img/folks.jpg', title: 'The chettinad folks tourists web Design', type: 'Web Design', url: be + '244523085/The-Chettinad-Folks-Tourist-web-Design' },
];

const theme = { main: '#1b66ff', glow: '#1450dc', top: '#01030a', bottom: '#040b22' };

export const defaults = { theme, person, about, experience, education, skills, projects };
