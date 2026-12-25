// All site content lives here, so you can update text without touching components.

export const links = {
  email: 'pritsuthar.dev@gmail.com',
  github: 'https://github.com/sutharprit2k26',
  linkedin: 'https://www.linkedin.com/in/pritesh-kumar-881567182/',
  cvDownload: 'https://drive.usercontent.google.com/u/0/uc?id=1hKtUC_hsNHajKOKXMtJQqXoZbs1UQYeE&export=download',
  cvView: 'https://drive.google.com/file/d/1hKtUC_hsNHajKOKXMtJQqXoZbs1UQYeE/view?usp=sharing',
};

export const tools = ['LangChain', 'LlamaIndex', 'OpenAI', 'HuggingFace', 'FastAPI', 'Redis'];

export const focus = [
  { icon: 'chat', title: 'LLM apps and RAG', text: 'Chatbots and question answering grounded in your own documents, built with LangChain, LlamaIndex and OpenAI.' },
  { icon: 'search', title: 'Semantic search', text: 'Embeddings and vector stores combined with TF-IDF, so results match both meaning and exact words.' },
  { icon: 'server', title: 'Python backends', text: 'FastAPI and Flask services, Redis, and Airflow data pipelines that keep models fed and fast.' },
];

export const qa = [
  {
    q: 'What do you work on?',
    a: 'I build RAG apps and search systems in Python. Most days that means embeddings, vector stores, TF-IDF, OpenAI models, and FastAPI services to run them.',
    sources: [{ label: 'About', href: '#top' }, { label: 'Skills', href: '#skills' }],
  },
  {
    q: 'Tell me about your RAG project',
    a: 'At Metacube I built a retrieval-augmented generation app. It finds relevant passages with embedding search plus TF-IDF, hands them to an LLM to write the answer, and runs on a FastAPI backend with a Gradio interface.',
    sources: [{ label: 'Selected work', href: '#work' }, { label: 'Experience', href: '#experience' }],
  },
  {
    q: 'What is your experience?',
    a: 'I have been a Software Engineer at Metacube since June 2022, after joining as a trainee in October 2021. Before the AI work I built MuleSoft integrations and Airflow pipelines for a US financial firm.',
    sources: [{ label: 'Experience', href: '#experience' }],
  },
  {
    q: 'How can I reach you?',
    a: 'Email me at pritsuthar.dev@gmail.com, or find me on GitHub and LinkedIn. I am happy to talk about RAG, retrieval or Python backends.',
    sources: [{ label: 'Contact', href: '#contact' }],
  },
];

export const pipeline = [
  { label: 'Documents', short: 'Docs', text: 'Source files are split into short passages the model can read.' },
  { label: 'Embeddings', short: 'Embed', text: 'Each passage becomes a vector with Sentence Transformers, so similar meanings sit close together.' },
  { label: 'Retrieve', text: 'A question is matched against the vector store and TF-IDF, and the best passages come back.' },
  { label: 'LLM', text: 'The question and those passages go to the language model as context.' },
  { label: 'Answer', text: 'The model writes an answer grounded in the passages, served through FastAPI.' },
];

export const projects = [
  { name: 'Deployed ML World', text: 'An automated trainer for supervised machine learning models.', href: 'https://github.com/sutharprit2k26/Deployed-Ml-World' },
  { name: 'Movie recommendation system', text: 'A movie recommendation system built in Python.', href: 'https://github.com/sutharprit2k26/Recommendation-System' },
  { name: 'Qurative.ai', text: 'Final-year team project, a Flask web app deployed on Heroku. [One line on what it does]', href: 'https://github.com/sutharprit2k26/Qurative.ai-final_year_project' },
  { name: 'ML model deployment', text: 'Deploying a logistic regression model with Python.', href: 'https://github.com/sutharprit2k26/logistic-ml-model-deployment' },
];

export const experience = [
  {
    year: '2022',
    dates: 'Jun 2022 to present',
    role: 'Software Engineer, Metacube Software',
    text: 'Python and AI development: fine-tuning pre-trained models, text completion and chatbots, semantic and TF-IDF search, and the RAG application above, served with FastAPI and demoed in Gradio.',
  },
  {
    year: '2021',
    dates: 'Oct 2021 to Jun 2022',
    role: 'Software Engineer Trainee, Metacube Software',
    text: 'Integration work for a US financial firm: REST APIs and data pipelines in MuleSoft, and Airflow DAGs to automate ingestion runs.',
  },
];

// x and y are positions on the skills map, in percent. Group: ai, be (backend and data), tl (interfaces and tools).
export const skills = [
  ['LangChain', 5, 12, 'ai'], ['OpenAI', 20, 8, 'ai'], ['LlamaIndex', 6, 30, 'ai'], ['Embeddings', 21, 26, 'ai'], ['HuggingFace', 8, 48, 'ai'],
  ['Vector stores', 22, 44, 'ai'], ['Sentence Transformers', 6, 66, 'ai'], ['TF-IDF', 25, 62, 'ai'], ['RediSearch', 16, 82, 'ai'],
  ['Python', 40, 10, 'be'], ['FastAPI', 52, 18, 'be'], ['Flask', 40, 30, 'be'], ['Redis', 54, 34, 'be'], ['PostgreSQL', 42, 50, 'be'],
  ['MySQL', 55, 54, 'be'], ['MuleSoft', 63, 42, 'be'], ['MongoDB', 40, 70, 'be'], ['Airflow', 54, 72, 'be'], ['Databricks', 43, 88, 'be'], ['AWS', 58, 88, 'be'],
  ['Gradio', 74, 14, 'tl'], ['Streamlit', 86, 22, 'tl'], ['Git', 76, 36, 'tl'], ['Linux', 88, 42, 'tl'], ['Postman', 74, 58, 'tl'],
  ['C++', 88, 62, 'tl'], ['Scala', 77, 78, 'tl'], ['Knowledge graphs', 81, 90, 'tl'],
].map(([name, x, y, group]) => ({ name, x, y, group }));

export const skillGroups = [
  { id: 'all', label: 'All', color: '#EDEBE6' },
  { id: 'ai', label: 'AI and search', color: '#9DAAFF', rgb: [157, 170, 255] },
  { id: 'be', label: 'Backend and data', color: '#C9A7FF', rgb: [201, 167, 255] },
  { id: 'tl', label: 'Interfaces and tools', color: '#7FD4E0', rgb: [127, 212, 224] },
];
