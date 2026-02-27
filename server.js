const express = require('express');
const path = require('path');
const app = express();
const PORT = 4000;

// Serve static files
app.use(express.static('public'));

// Sample texts for typing practice
const sampleTexts = [
  {
    id: 1,
    difficulty: 'Easy',
    text: 'The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet at least once.'
  },
  {
    id: 2,
    difficulty: 'Medium',
    text: 'Proofreading is an essential step to catch errors that spell check might miss. Read your work aloud to identify awkward phrasing or missing words. Take a break before proofreading to approach it with fresh eyes. Look for typos, grammatical mistakes, and inconsistencies in formatting.'
  },
  {
    id: 3,
    difficulty: 'Hard',
    text: 'JavaScript is a versatile programming language that powers modern web development. It enables developers to create dynamic, interactive websites with real-time updates. From front-end frameworks like React and Vue to back-end environments like Node.js, JavaScript has become ubiquitous in the tech industry.'
  },
  {
    id: 4,
    difficulty: 'Expert',
    text: `It has long been debated whether TOPIC-CHANGE is beneficial in modern society. This essay argues that it indeed brings significant advantages, as evidenced by its role in enhancing efficiency and quality of life. To support this view, the following paragraphs will explore its key benefits, address potential drawbacks, and highlight its broader implications.

The primary advantage of TOPIC-CHANGE lies in its ability to improve efficiency and accessibility in daily life. For instance, research from various studies shows that it streamlines processes, allowing individuals to save time and resources. Additionally, in professional settings, it boosts productivity by enabling better organization and collaboration. As a result, communities and organizations that adopt it often experience measurable improvements in overall performance, making it an indispensable tool in today's fast-paced world.

However, critics point out potential drawbacks, such as increased dependency or unintended negative consequences. While these concerns are valid, they can be mitigated through proper management and education. For example, implementing guidelines and safeguards ensures that risks are minimized without diminishing the core benefits.

In conclusion, TOPIC-CHANGE plays a crucial role in fostering innovation and societal progress, with its positive impacts far outweighing any manageable downsides. By promoting responsible use, societies can maximize its contributions to well-being and efficiency. Ultimately, embracing TOPIC-CHANGE is essential for future development in an increasingly interconnected world.`
  }
];

// API endpoint to get texts
app.get('/api/texts', (req, res) => {
  res.json(sampleTexts);
});

app.get('/api/texts/:id', (req, res) => {
  const text = sampleTexts.find(t => t.id === parseInt(req.params.id));
  if (text) {
    res.json(text);
  } else {
    res.status(404).json({ error: 'Text not found' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✨ Typing Practice App running at http://localhost:${PORT}`);
  console.log(`Open your browser and navigate to the URL above to start practicing!`);
});
