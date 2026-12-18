import { DictionaryEntry, QAPair } from '../types/dictionary';

export const OFFLINE_DICTIONARY: DictionaryEntry[] = [
  {
    id: '1',
    word: 'Artificial Intelligence',
    phonetic: '/ˌɑːrtɪˈfɪʃl ɪnˈtelɪdʒəns/',
    partOfSpeech: 'noun',
    definition: 'The simulation of human intelligence processes by machines, especially computer systems, including learning, reasoning, and self-correction.',
    examples: [
      'Artificial intelligence is used in image recognition and natural language processing.',
      'The offline chatbot utilizes local artificial intelligence models.'
    ],
    synonyms: ['AI', 'machine intelligence', 'automated reasoning'],
    category: 'Technology'
  },
  {
    id: '2',
    word: 'Offline Model',
    phonetic: '/ˈɔːflaɪn ˈmɑːdl/',
    partOfSpeech: 'noun',
    definition: 'A machine learning or language model that executes directly on a local device without requiring an active internet connection or external API server.',
    examples: [
      'Running an offline model ensures user data privacy.',
      'Quantized models like GGUF allow mobile devices to host an offline model efficiently.'
    ],
    synonyms: ['on-device model', 'edge AI', 'local model'],
    category: 'Machine Learning'
  },
  {
    id: '3',
    word: 'Natural Language Processing',
    phonetic: '/ˈnætʃrəl ˈlæŋɡwɪdʒ ˈprɑːsesɪŋ/',
    partOfSpeech: 'noun',
    definition: 'A subfield of computer science and AI concerned with giving computers the ability to understand text and spoken words in much the same way human beings can.',
    examples: [
      'NLP allows chatbots to parse and understand user intentions.'
    ],
    synonyms: ['NLP', 'computational linguistics', 'text parsing'],
    category: 'Technology'
  },
  {
    id: '4',
    word: 'Dictionary',
    phonetic: '/ˈdɪkʃəneri/',
    partOfSpeech: 'noun',
    definition: 'A reference resource containing words, their meanings, pronunciations, parts of speech, synonyms, and usage examples.',
    examples: [
      'The app consults an embedded dictionary to verify technical terms.'
    ],
    synonyms: ['lexicon', 'glossary', 'vocabulary', 'thesaurus'],
    category: 'General'
  },
  {
    id: '5',
    word: 'Quantization',
    phonetic: '/ˌkwɑːntɪˈzeɪʃn/',
    partOfSpeech: 'noun',
    definition: 'The process of reducing the precision of model weights (e.g., 16-bit float to 4-bit integer) to dramatically decrease memory footprint and speed up local execution.',
    examples: [
      '4-bit quantization reduces an 8GB LLM model size down to under 2GB.'
    ],
    synonyms: ['model compression', 'weight reduction'],
    category: 'Machine Learning'
  }
];

export const OFFLINE_QA_PAIRS: QAPair[] = [
  {
    id: 'qa1',
    keywords: ['offline', 'internet', 'connection', 'work'],
    question: 'How does this app work offline?',
    answer: 'This app uses a built-in dictionary and local search engine to reply instantly without needing an internet connection or cloud server.',
    category: 'App Info'
  },
  {
    id: 'qa2',
    keywords: ['ai', 'model', 'local', 'llm'],
    question: 'What AI model powers this chatbot?',
    answer: 'The bot operates on a hybrid architecture combining an embedded rich dictionary index with local edge AI processing for smart responses.',
    category: 'Technology'
  },
  {
    id: 'qa3',
    keywords: ['privacy', 'secure', 'data', 'store'],
    question: 'Is my chat data private and secure?',
    answer: 'Yes! All conversations and dictionary lookups are processed 100% locally on your device. Zero data is uploaded to external servers.',
    category: 'Security'
  }
];
