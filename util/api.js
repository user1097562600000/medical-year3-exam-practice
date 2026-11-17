 async function getMetaData() {
  
  try {
    
    const response = await fetch('/data/metadata.json');
    
    if(!response.ok){
      console.log("Error fetching data.");
      return null;
    }
    
    const data = await response.json();
    return data;
    
  } catch (e) {
    console.log("Error fetching API.");
  }
}

async function getModule(module) {
  
  try {
    
    const response = await fetch(`data/${encodeURIComponent(module)}.json`);
    
    if(!response.ok) {
      console.log("Error fetching data.");
      return null;
    }
    
    const data = await response.json();
    return data;
    
  } catch (e){
    console.log("Error fetching API.");
  }
}

export {getMetaData, getModule};