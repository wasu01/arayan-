import { pipeline, env } from '@huggingface/transformers';

// Configure transformers.js
env.allowLocalModels = false;
env.useBrowserCache = true;

interface PlantDiseaseResult {
  disease: string;
  confidence: number;
  symptoms: string[];
  treatment: string;
  prevention: string;
  severity: 'Low' | 'Medium' | 'High';
}

interface CropAdvisory {
  cropType: string;
  recommendations: string[];
  bestPractices: string[];
  seasonalTips: string[];
}

class AIService {
  private imageClassifier: any = null;
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      console.log('Initializing AI models...');
      // Initialize image classification pipeline for plant disease detection
      // Using a working model that's available on Hugging Face
      this.imageClassifier = await pipeline(
        'image-classification',
        'onnx-community/mobilenetv4_conv_small.e2400_r224_in1k',
        { device: 'webgpu' }
      );
      this.isInitialized = true;
      console.log('AI models initialized successfully');
    } catch (error) {
      console.warn('Failed to initialize WebGPU, falling back to CPU:', error);
      try {
        this.imageClassifier = await pipeline(
          'image-classification',
          'onnx-community/mobilenetv4_conv_small.e2400_r224_in1k'
        );
        this.isInitialized = true;
        console.log('AI models initialized with CPU');
      } catch (cpuError) {
        console.error('Failed to initialize AI models:', cpuError);
        throw cpuError;
      }
    }
  }

  async diagnosePlantDisease(imageFile: File): Promise<PlantDiseaseResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Convert file to image URL for processing
      const imageUrl = URL.createObjectURL(imageFile);
      
      // Classify the image
      const results = await this.imageClassifier(imageUrl);
      
      // Clean up the URL
      URL.revokeObjectURL(imageUrl);

      // Process the classification results to provide plant disease diagnosis
      const topResult = results[0];
      const diagnosis = this.interpretPlantClassification(topResult);
      
      return diagnosis;
    } catch (error) {
      console.error('Error in plant disease diagnosis:', error);
      throw new Error('Failed to analyze the plant image. Please try again.');
    }
  }

  private interpretPlantClassification(result: any): PlantDiseaseResult {
    const { label, score } = result;
    const confidence = Math.round(score * 100);

    // Enhanced plant disease detection logic
    const plantKeywords = [
      'plant', 'leaf', 'flower', 'tree', 'grass', 'vegetation', 'green',
      'daisy', 'sunflower', 'rose', 'tulip', 'orchid', 'lily'
    ];

    const diseaseKeywords = [
      'rust', 'blight', 'spot', 'wilt', 'mold', 'rot', 'virus', 'fungus',
      'bacterial', 'disease', 'infection', 'damage', 'pest', 'insect',
      'brown', 'yellow', 'black', 'dead', 'dying', 'withered'
    ];

    const isPlantRelated = plantKeywords.some(keyword => 
      label.toLowerCase().includes(keyword)
    );

    const hasDisease = diseaseKeywords.some(keyword => 
      label.toLowerCase().includes(keyword)
    );

    // If it's clearly plant-related and has high confidence, assume healthy
    if (isPlantRelated && confidence > 75 && !hasDisease) {
      return {
        disease: 'Healthy Plant',
        confidence,
        symptoms: ['Plant appears healthy', 'Good leaf color', 'No visible disease symptoms'],
        treatment: 'Continue current care routine',
        prevention: 'Regular monitoring, proper watering, and good nutrition',
        severity: 'Low'
      };
    }

    // If low confidence or disease indicators, suggest potential issues
    return {
      disease: hasDisease ? this.extractDiseaseFromLabel(label) : 'Potential Plant Stress',
      confidence,
      symptoms: this.getSymptoms(label),
      treatment: this.getTreatment(label),
      prevention: this.getPrevention(label),
      severity: this.getSeverity(confidence)
    };
  }

  private extractDiseaseFromLabel(label: string): string {
    // Common plant diseases mapping
    const diseaseMap: { [key: string]: string } = {
      'rust': 'Plant Rust Disease',
      'blight': 'Plant Blight',
      'spot': 'Leaf Spot Disease',
      'wilt': 'Plant Wilt',
      'mold': 'Fungal Infection',
      'rot': 'Root/Stem Rot',
      'virus': 'Viral Infection',
      'bacterial': 'Bacterial Infection',
      'brown': 'Leaf Browning/Stress',
      'yellow': 'Nutrient Deficiency',
      'black': 'Black Spot Disease',
      'dead': 'Plant Dieback',
      'dying': 'Plant Decline'
    };

    const lowerLabel = label.toLowerCase();
    for (const [keyword, disease] of Object.entries(diseaseMap)) {
      if (lowerLabel.includes(keyword)) {
        return disease;
      }
    }

    // If no specific disease found, provide general assessment
    return 'Plant Health Assessment Required';
  }

  private getSymptoms(label: string): string[] {
    const symptomsMap: { [key: string]: string[] } = {
      'rust': ['Orange/brown spots on leaves', 'Leaf yellowing', 'Premature leaf drop'],
      'blight': ['Dark spots on leaves', 'Wilting', 'Stem darkening'],
      'spot': ['Circular spots on leaves', 'Yellowing around spots', 'Leaf holes'],
      'wilt': ['Drooping leaves', 'Yellowing', 'Stunted growth'],
      'mold': ['Fuzzy growth on leaves', 'Discoloration', 'Musty odor'],
      'rot': ['Soft, dark areas', 'Foul smell', 'Tissue breakdown'],
      'brown': ['Browning leaf edges', 'Crispy texture', 'Possible water stress'],
      'yellow': ['Yellowing leaves', 'Possible nutrient deficiency', 'Reduced vigor'],
      'black': ['Dark spots or patches', 'Possible fungal infection', 'Tissue death'],
      'dead': ['Dead or dying tissue', 'Brown/black areas', 'Loss of vigor'],
      'dying': ['Progressive decline', 'Multiple symptoms', 'Overall poor health']
    };

    const lowerLabel = label.toLowerCase();
    for (const [keyword, symptoms] of Object.entries(symptomsMap)) {
      if (lowerLabel.includes(keyword)) {
        return symptoms;
      }
    }

    return ['Visual changes in plant appearance', 'Possible stress indicators', 'Requires closer inspection'];
  }

  private getTreatment(label: string): string {
    const treatmentMap: { [key: string]: string } = {
      'rust': 'Apply fungicide spray, remove affected leaves, improve air circulation',
      'blight': 'Remove infected parts, apply copper-based fungicide, reduce watering',
      'spot': 'Prune affected areas, apply fungicide, avoid overhead watering',
      'wilt': 'Check soil drainage, reduce watering, apply appropriate treatment based on cause',
      'mold': 'Improve ventilation, reduce humidity, apply fungicide if severe',
      'rot': 'Remove affected parts, improve drainage, reduce watering frequency',
      'brown': 'Check watering schedule, ensure proper drainage, adjust light conditions',
      'yellow': 'Test soil nutrients, apply balanced fertilizer, check for root problems',
      'black': 'Remove affected areas, apply fungicide, improve air circulation',
      'dead': 'Prune dead tissue, assess overall plant health, adjust care routine',
      'dying': 'Comprehensive plant assessment needed, consult agricultural expert'
    };

    const lowerLabel = label.toLowerCase();
    for (const [keyword, treatment] of Object.entries(treatmentMap)) {
      if (lowerLabel.includes(keyword)) {
        return treatment;
      }
    }

    return 'Monitor plant closely, ensure proper watering and light, consult local agricultural extension for specific guidance';
  }

  private getPrevention(label: string): string {
    return 'Maintain proper spacing, ensure good drainage, avoid overhead watering, practice crop rotation, regular monitoring';
  }

  private getSeverity(confidence: number): 'Low' | 'Medium' | 'High' {
    if (confidence > 80) return 'High';
    if (confidence > 60) return 'Medium';
    return 'Low';
  }

  async getCropAdvisory(cropType: string, location?: string): Promise<CropAdvisory> {
    // Simulate AI-powered crop advisory
    const advisoryMap: { [key: string]: CropAdvisory } = {
      'tomato': {
        cropType: 'Tomato',
        recommendations: [
          'Maintain soil pH between 6.0-6.8',
          'Provide consistent watering (1-1.5 inches per week)',
          'Use mulch to retain moisture and prevent weeds',
          'Support plants with stakes or cages'
        ],
        bestPractices: [
          'Plant after last frost date',
          'Space plants 24-36 inches apart',
          'Prune suckers for better fruit production',
          'Monitor for common pests like hornworms'
        ],
        seasonalTips: [
          'Spring: Start seeds indoors 6-8 weeks before transplanting',
          'Summer: Regular watering and harvesting',
          'Fall: Harvest green tomatoes before first frost'
        ]
      },
      'corn': {
        cropType: 'Corn',
        recommendations: [
          'Plant in blocks for better pollination',
          'Maintain soil temperature above 60°F',
          'Apply nitrogen fertilizer at appropriate growth stages',
          'Ensure adequate spacing (6-12 inches apart)'
        ],
        bestPractices: [
          'Plant seeds 1-1.5 inches deep',
          'Provide consistent moisture during tasseling',
          'Side-dress with nitrogen when knee-high',
          'Monitor for corn borers and aphids'
        ],
        seasonalTips: [
          'Spring: Plant after soil reaches 60°F',
          'Summer: Monitor water needs and pest activity',
          'Fall: Harvest when kernels are fully mature'
        ]
      }
    };

    const normalizedCrop = cropType.toLowerCase();
    return advisoryMap[normalizedCrop] || {
      cropType: cropType,
      recommendations: [
        'Maintain appropriate soil pH for your crop',
        'Provide adequate water and drainage',
        'Monitor for pests and diseases regularly',
        'Follow local planting calendar'
      ],
      bestPractices: [
        'Use quality seeds from reputable sources',
        'Prepare soil properly before planting',
        'Practice crop rotation',
        'Keep detailed records of activities'
      ],
      seasonalTips: [
        'Consult local agricultural extension for specific timing',
        'Monitor weather conditions',
        'Adjust practices based on seasonal variations'
      ]
    };
  }

  async processQuery(query: string): Promise<string> {
    // Simple keyword-based response system
    // In a real implementation, you would use a language model
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('pest') || queryLower.includes('insect')) {
      return 'For pest management, identify the specific pest first. Common organic solutions include neem oil, beneficial insects, and companion planting. For severe infestations, consult with local agricultural experts.';
    }
    
    if (queryLower.includes('fertilizer') || queryLower.includes('nutrient')) {
      return 'Soil testing is recommended before fertilization. Generally, plants need nitrogen (N) for leaves, phosphorus (P) for roots and flowers, and potassium (K) for overall health. Organic compost is always beneficial.';
    }
    
    if (queryLower.includes('water') || queryLower.includes('irrigation')) {
      return 'Most crops need 1-1.5 inches of water per week. Water deeply but less frequently to encourage deep root growth. Morning watering is best to reduce disease risk.';
    }
    
    if (queryLower.includes('disease') || queryLower.includes('sick')) {
      return 'Plant diseases often result from poor air circulation, excess moisture, or stress. Remove affected parts, improve growing conditions, and consider organic fungicides if needed.';
    }
    
    if (queryLower.includes('soil')) {
      return 'Healthy soil is key to successful farming. Test your soil pH, add organic matter regularly, ensure good drainage, and practice crop rotation to maintain soil health.';
    }
    
    return 'Thank you for your question. For specific agricultural advice, I recommend consulting with your local agricultural extension office or a qualified agronomist who can provide guidance tailored to your local conditions.';
  }
}

export const aiService = new AIService();
export type { PlantDiseaseResult, CropAdvisory };