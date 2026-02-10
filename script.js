async function loadRAGData() {
  try {
    const response = await fetch("rag_data.txt");
    return await response.text();
  } catch (e) {
    return ""; // If file not found, ignore
  }
}

async function analyze() {
  const size = parseInt(document.getElementById("size").value);
  const usage = parseInt(document.getElementById("usage").value);
  const activities = document.getElementById("activities").value;
  const output = document.getElementById("output");

  if (!size || !usage || !activities) {
    output.innerHTML = "⚠ Please fill all fields.";
    return;
  }

  // Check if API key is available
  if (typeof API_KEY !== "undefined" && API_KEY && API_KEY !== "YOUR_API_KEY_HERE") {
    // AI API version
    output.innerHTML = "Analyzing with AI...";

    const ragText = await loadRAGData();

    const prompt = `
You are an AI Water Sustainability Advisor.

Knowledge Base:
${ragText}

User data:
- Household size: ${size}
- Daily water usage: ${usage} liters
- Activities: ${activities}

Tasks:
1. Compare user usage with knowledge base.
2. Identify inefficiencies and wastage.
3. Suggest practical water-saving actions.
4. Explain sustainability impact clearly.
5. Be ethical, practical, and transparent.
`;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + API_KEY
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.3
        })
      });

      const data = await response.json();
      output.innerHTML = data.choices[0].message.content;

    } catch (error) {
      console.error(error);
      output.innerHTML = "❌ Error connecting to AI service. Showing offline demo instead.";
      offlineAnalyze(size, usage, activities, output);
    }

  } else {
    // Offline rule-based version
    offlineAnalyze(size, usage, activities, output);
  }
}

// Offline rule-based analysis
function offlineAnalyze(size, usage, activities, output) {
  const recommended = size * 135; // WHO guideline
  let result = "";

  if (usage > recommended) {
    result += `⚠ High water usage detected for a ${size}-member household.<br>`;
    result += `Recommended usage: ${recommended} liters/day.<br>`;
    result += `Possible wastage in: ${activities}<br>`;
    result += `<b>Suggestions:</b><ul>`;
    
    if (activities.toLowerCase().includes("shower")) {
      result += "<li>Reduce shower duration to 5 minutes</li>";
    }
    if (activities.toLowerCase().includes("washing machine")) {
      result += "<li>Use full-load washing machines</li>";
    }
    if (activities.toLowerCase().includes("car")) {
      result += "<li>Wash car using bucket instead of hose</li>";
    }

    result += "<li>Fix leaking taps or pipes</li></ul>";
    result += "<b>Impact:</b> Conserves freshwater and supports SDG 6.";
  } else {
    result += `Your water usage is within sustainable limits.<br>`;
    result += "Good practices observed! Keep conserving water.";
  }

  output.innerHTML = result;
}
