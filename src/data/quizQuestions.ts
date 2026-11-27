export type QuizCategory = 'Science & Space' | 'World History' | 'Tech & Logic' | 'Arts & Culture';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_CATEGORIES: Array<'All Topics' | QuizCategory> = [
  'All Topics',
  'Science & Space',
  'World History',
  'Tech & Logic',
  'Arts & Culture',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Science & Space
  {
    id: 'sci-1',
    category: 'Science & Space',
    prompt: 'Which planet in our solar system rotates on its side at an axial tilt of nearly 98 degrees?',
    options: ['Neptune', 'Uranus', 'Saturn', 'Venus'],
    correctIndex: 1,
    explanation: 'Uranus has an extreme axial tilt of 97.77°, making its poles face the Sun for decades at a time.',
  },
  {
    id: 'sci-2',
    category: 'Science & Space',
    prompt: 'What is the only metal that is liquid at standard room temperature and pressure?',
    options: ['Gallium', 'Cesium', 'Mercury', 'Bismuth'],
    correctIndex: 2,
    explanation: 'Mercury melts at -38.8°C, whereas gallium melts slightly above room temperature at 29.8°C.',
  },
  {
    id: 'sci-3',
    category: 'Science & Space',
    prompt: 'Roughly how long does light from the Sun take to reach Earth?',
    options: ['8 seconds', '8 minutes', '22 minutes', '1.3 hours'],
    correctIndex: 1,
    explanation: 'At 299,792 km/s, sunlight travels one astronomical unit in about 8 minutes and 20 seconds.',
  },
  {
    id: 'sci-4',
    category: 'Science & Space',
    prompt: 'Which organelle is responsible for synthesizing most of a eukaryotic cell’s ATP?',
    options: ['Golgi apparatus', 'Ribosome', 'Mitochondrion', 'Lysosome'],
    correctIndex: 2,
    explanation: 'Mitochondria generate chemical energy in the form of ATP through oxidative phosphorylation.',
  },
  {
    id: 'sci-5',
    category: 'Science & Space',
    prompt: 'What gas makes up approximately 78% of Earth’s dry atmosphere?',
    options: ['Oxygen', 'Argon', 'Nitrogen', 'Carbon dioxide'],
    correctIndex: 2,
    explanation: 'Dry air is roughly 78.08% nitrogen, 20.95% oxygen, and 0.93% argon.',
  },
  {
    id: 'sci-6',
    category: 'Science & Space',
    prompt: 'Which moon of Saturn possesses thick nitrogen clouds and liquid methane lakes on its surface?',
    options: ['Enceladus', 'Titan', 'Europa', 'Ganymede'],
    correctIndex: 1,
    explanation: 'Titan is the only known moon with a dense atmosphere and stable bodies of surface liquid.',
  },

  // World History
  {
    id: 'his-1',
    category: 'World History',
    prompt: 'In what year did the Gutenberg movable-type printing press begin producing Bibles in Mainz?',
    options: ['1415', '1455', '1492', '1517'],
    correctIndex: 1,
    explanation: 'Johannes Gutenberg completed his 42-line Latin Bible around 1455, transforming European literacy.',
  },
  {
    id: 'his-2',
    category: 'World History',
    prompt: 'Which ancient city served as the capital of the Inca Empire high in the Andes Mountains?',
    options: ['Tenochtitlan', 'Cusco', 'Teotihuacan', 'Tikal'],
    correctIndex: 1,
    explanation: 'Cusco was the political and religious center of Tawantinsuyu, the Inca Empire.',
  },
  {
    id: 'his-3',
    category: 'World History',
    prompt: 'The Rosetta Stone helped scholars decipher Egyptian hieroglyphs because its decree was carved in three scripts, including which other two?',
    options: ['Latin and Phoenician', 'Demotic and Ancient Greek', 'Aramaic and Coptic', 'Sumerian and Akkadian'],
    correctIndex: 1,
    explanation: 'Jean-François Champollion used the parallel Ancient Greek and Demotic inscriptions to crack hieroglyphs in 1822.',
  },
  {
    id: 'his-4',
    category: 'World History',
    prompt: 'Which explorer’s expedition completed the first recorded circumnavigation of the Earth in 1522?',
    options: ['Vasco da Gama', 'Ferdinand Magellan & Juan Sebastián Elcano', 'Bartolomeu Dias', 'James Cook'],
    correctIndex: 1,
    explanation: 'Magellan launched the voyage in 1519, and Elcano captained the surviving ship Victoria back to Spain in 1522.',
  },
  {
    id: 'his-5',
    category: 'World History',
    prompt: 'In 1215, English barons forced King John to seal which foundational constitutional charter?',
    options: ['Bill of Rights', 'Magna Carta', 'Treaty of Verdun', 'Domesday Book'],
    correctIndex: 1,
    explanation: 'Magna Carta established that even the monarch was subject to the law of the land.',
  },
  {
    id: 'his-6',
    category: 'World History',
    prompt: 'Which dynasty oversaw the construction of the vast maritime treasure fleets commanded by Zheng He?',
    options: ['Tang Dynasty', 'Song Dynasty', 'Ming Dynasty', 'Qing Dynasty'],
    correctIndex: 2,
    explanation: 'Between 1405 and 1433, Ming Emperor Yongle dispatched Zheng He across the Indian Ocean.',
  },

  // Tech & Logic
  {
    id: 'tech-1',
    category: 'Tech & Logic',
    prompt: 'What is the time complexity of binary search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation: 'Each comparison halves the remaining search interval, yielding logarithmic O(log n) steps.',
  },
  {
    id: 'tech-2',
    category: 'Tech & Logic',
    prompt: 'Who wrote the 1843 notes containing what is widely recognized as the first published computer algorithm?',
    options: ['Alan Turing', 'Ada Lovelace', 'Grace Hopper', 'Charles Babbage'],
    correctIndex: 1,
    explanation: 'Ada Lovelace authored an algorithm for computing Bernoulli numbers on Babbage’s Analytical Engine.',
  },
  {
    id: 'tech-3',
    category: 'Tech & Logic',
    prompt: 'In hexadecimal notation, what decimal value does the two-digit number 2F represent?',
    options: ['39', '45', '47', '51'],
    correctIndex: 2,
    explanation: '2F in base 16 equals (2 × 16) + 15 = 32 + 15 = 47.',
  },
  {
    id: 'tech-4',
    category: 'Tech & Logic',
    prompt: 'Which logic gate outputs true only when its two boolean inputs are different?',
    options: ['NAND', 'NOR', 'XOR', 'XNOR'],
    correctIndex: 2,
    explanation: 'XOR (Exclusive OR) evaluates to 1 when exactly one of its two inputs is 1.',
  },
  {
    id: 'tech-5',
    category: 'Tech & Logic',
    prompt: 'Which HTTP status code specifically indicates that a resource was successfully created?',
    options: ['200', '201', '204', '302'],
    correctIndex: 1,
    explanation: '201 Created signals that a request succeeded and resulted in one or more new resources.',
  },
  {
    id: 'tech-6',
    category: 'Tech & Logic',
    prompt: 'A clock shows 3:15. What is the exact angle in degrees between the hour hand and the minute hand?',
    options: ['0°', '7.5°', '15°', '22.5°'],
    correctIndex: 1,
    explanation: 'At 3:15 the minute hand is at 90°, while the hour hand has moved a quarter of 30° past 3, to 97.5°.',
  },

  // Arts & Culture
  {
    id: 'art-1',
    category: 'Arts & Culture',
    prompt: 'Which architectural and design school founded in Weimar in 1919 championed unity between fine art and industrial craft?',
    options: ['De Stijl', 'Bauhaus', 'Art Nouveau', 'Futurism'],
    correctIndex: 1,
    explanation: 'Founded by Walter Gropius, the Bauhaus shaped modern typography, furniture, and architecture.',
  },
  {
    id: 'art-2',
    category: 'Arts & Culture',
    prompt: 'How many keys are on a standard modern concert grand piano?',
    options: ['76', '84', '88', '92'],
    correctIndex: 2,
    explanation: 'A standard piano has 88 keys: 52 white keys and 36 black keys spanning seven octaves plus a minor third.',
  },
  {
    id: 'art-3',
    category: 'Arts & Culture',
    prompt: 'Which Dutch Post-Impressionist painted “Wheatfield with Crows” and “The Starry Night”?',
    options: ['Johannes Vermeer', 'Vincent van Gogh', 'Piet Mondrian', 'Rembrandt van Rijn'],
    correctIndex: 1,
    explanation: 'Vincent van Gogh painted both works near the end of his life in 1889–1890.',
  },
  {
    id: 'art-4',
    category: 'Arts & Culture',
    prompt: 'In traditional Japanese poetry, what is the standard syllable pattern of a haiku?',
    options: ['5-5-5', '5-7-5', '7-5-7', '4-6-4'],
    correctIndex: 1,
    explanation: 'A classic haiku arranges 17 phonetic units (on) across three phrases of 5, 7, and 5.',
  },
  {
    id: 'art-5',
    category: 'Arts & Culture',
    prompt: 'Which stringed instrument is tuned in fifths to the pitches C3, G3, D4, and A4?',
    options: ['Violin', 'Viola', 'Cello', 'Double Bass'],
    correctIndex: 1,
    explanation: 'The viola sits a fifth below the violin (G3-D4-A4-E5) and an octave above the cello (C2-G2-D3-A3).',
  },
  {
    id: 'art-6',
    category: 'Arts & Culture',
    prompt: 'Who composed the “Brandenburg Concertos” between 1708 and 1721?',
    options: ['Antonio Vivaldi', 'Johann Sebastian Bach', 'George Frideric Handel', 'Wolfgang Amadeus Mozart'],
    correctIndex: 1,
    explanation: 'J.S. Bach presented the six instrumental concertos to Margrave Christian Ludwig of Brandenburg-Schwedt.',
  },
];
