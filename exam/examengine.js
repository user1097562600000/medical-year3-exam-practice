import { getMetaData, getModule } from "/util/api.js";

const examWeights = {
  Medicine: {
    Cardiovascular: { emq: 2, sba: 4, emqFavour: 4, sbaFavour: 5 },
    Respiratory: { emq: 2, sba: 4, emqFavour: 3, sbaFavour: 3 },
    Abdominal: { emq: 2, sba: 3, emqFavour: 3, sbaFavour: 4 },
    Endocrine: { emq: 1, sba: 4, emqFavour: 2, sbaFavour: 5 },
    Nervous: { emq: 1, sba: 3, emqFavour: 3, sbaFavour: 3 },
    Infection: { emq: 2, sba: 4, emqFavour: 2, sbaFavour: 4 },
    Geriatric: { emq: 2, sba: 4, emqFavour: 1, sbaFavour: 2 },
    Palliative: { emq: 0, sba: 4, emqFavour: 0, sbaFavour: 4 },
    Dermatology: { emq: 2, sba: 3, emqFavour: 1, sbaFavour: 3 },
    Ethics: { emq: 0, sba: 3, emqFavour: 0, sbaFavour: 4 },
    Rehabilitation: { emq: 0, sba: 4, emqFavour: 0, sbaFavour: 5 }
  },
  
  Surgery: {
    Principles: { emq: 0, sba: 9.5, emqFavour: 0, sbaFavour: 4 },
    "Head & Neck": { emq: 0, sba: 8.5, emqFavour: 0, sbaFavour: 4 },
    Breast: { emq: 0, sba: 9, emqFavour: 0, sbaFavour: 5 },
    Thorax: { emq: 0, sba: 7, emqFavour: 0, sbaFavour: 3 },
    Abdomen: { emq: 0, sba: 10.0, emqFavour: 0, sbaFavour: 5 },
    Pelvic: { emq: 0, sba: 9.5, emqFavour: 0, sbaFavour: 5 },
    "Sur Ethics": { emq: 0, sba: 6, emqFavour: 0, sbaFavour: 3 },
    Vascular: { emq: 0, sba: 6, emqFavour: 0, sbaFavour: 2 },
    Ortho: { emq: 0, sba: 8, emqFavour: 0, sbaFavour: 5 },
    ENT: { emq: 0, sba: 8, emqFavour: 0, sbaFavour: 4 },
    Maxillofacial: { emq: 0, sba: 7, emqFavour: 0, sbaFavour: 3 },
    Eye: { emq: 0, sba: 6, emqFavour: 0, sbaFavour: 4 },
    Neuro: { emq: 0, sba: 7, emqFavour: 0, sbaFavour: 3 }
  }
};


function generateExamAllocation(stream, availableQuestions) {
  const weights = examWeights[stream];
  const available = availableQuestions[stream];

  if (!weights || !available) {
    throw new Error(`Invalid stream: ${stream}`);
  }

  const isMedicine = stream === "Medicine";

  function allocate(type, favourType, total) {
    const modules = Object.entries(weights)
      .filter(([_, w]) => w[type] > 0)
      .map(([name, w]) => ({
        name,
        weight: w[type],
        favour: w[favourType],
        available: Math.max(0, available[name]?.[type] || 0),
        desired: 0,
        count: 0
      }));

    function pick(pool, compensation = false) {
      const chances = pool.map(m =>
        m.weight /
        (m.favour + m.desired + m.count + (compensation ? 1 : 0))
      );

      const sum = chances.reduce((a, b) => a + b, 0);
      let random = Math.random() * sum;

      for (let i = 0; i < pool.length; i++) {
        random -= chances[i];
        if (random <= 0) return pool[i];
      }

      return pool[pool.length - 1];
    }

    // Stage 1: Generate the preferred weighted distribution
    for (let i = 0; i < total; i++) {
      const module = pick(modules);
      module.desired++;
    }

    // Apply available question limits
    for (const module of modules) {
      module.count = Math.min(
        module.desired,
        module.available
      );
    }

    const allocated = modules.reduce(
      (sum, m) => sum + m.count, 0
    );

    let remaining = total - allocated;

    // Stage 2: Compensate shortages using remaining stock
    const compensationNeeded = remaining;

    const capacity = modules.reduce(
      (sum, m) => sum + m.available - m.count, 0
    );

    const compensationLimit = Math.min(remaining, capacity);

    for (let i = 0; i < compensationLimit; i++) {
      const eligible = modules.filter(
        m => m.count < m.available
      );

      if (!eligible.length) break;

      const module = pick(eligible, true);
      module.count++;
      remaining--;
    }

    const compensated = compensationNeeded - remaining;

    if (compensated > 0) {
      if (typeof onQuestionCompensated === "function") {
        onQuestionCompensated({
          stream,
          type,
          count: compensated
        });
      }
    }

    return Object.fromEntries(
      modules.map(m => [m.name, m.count])
    );
  }

  const sba = allocate(
    "sba",
    "sbaFavour",
    isMedicine ? 50 : 100
  );

  const emq = isMedicine
    ? allocate("emq", "emqFavour", 10)
    : {};

  return Object.fromEntries(
    Object.keys(available).map(name => [
      name,
      isMedicine
        ? {
            sba: sba[name] || 0,
            emq: emq[name] || 0
          }
        : {
            sba: sba[name] || 0
          }
    ])
  );
}

function fisherYates(array) {
  const shuffled = [...array];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

export async function createExamPaper(batch, questionStatistics) {
  
  const paper = {
    "emqArray": [],
    "sbaArray": []
  }
  
  const questionCatalog = generateExamAllocation(batch, questionStatistics);
  console.log(JSON.stringify(questionCatalog));
  for(const [module, counts] of Object.entries(questionCatalog)) {
    const data = await getModule(module);
    
    if(!data) return null;
    
    for(const type of ["sbaArray", "emqArray"]) {
      const count = counts[type.slice(0, 3)] || 0;
      
      if(!count) continue;
      
      const questions = data?.[type] || [];
      
      paper[type].push(
        ...fisherYates(questions).slice(0, count)
      );
    }
  }
  
  return paper;
}