import React, { useState, useCallback } from 'react';
import { Upload, Camera, Loader2, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/enhanced-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { aiService, type PlantDiseaseResult } from '@/services/aiService';
import { toast } from 'sonner';

interface ImageUploadProps {
  onDiagnosisComplete?: (result: PlantDiseaseResult) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onDiagnosisComplete }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<PlantDiseaseResult | null>(null);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setDiagnosis(null);
    }
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('File size must be less than 10MB');
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setDiagnosis(null);
    }
  }, []);

  const analyzePlant = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    setIsAnalyzing(true);
    try {
      toast.info('Analyzing plant image...', { duration: 2000 });
      const result = await aiService.diagnosePlantDisease(selectedFile);
      setDiagnosis(result);
      onDiagnosisComplete?.(result);
      
      if (result.disease === 'Healthy Plant') {
        toast.success('Great! Your plant appears healthy');
      } else {
        toast.warning(`Detected: ${result.disease}`);
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast.error('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setDiagnosis(null);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-destructive text-destructive-foreground';
      case 'Medium': return 'bg-warning text-primary-foreground';
      case 'Low': return 'bg-plant text-primary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'High': return <AlertTriangle className="h-4 w-4" />;
      case 'Medium': return <Info className="h-4 w-4" />;
      case 'Low': return <CheckCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-plant/20 shadow-plant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-plant">
            <Camera className="h-5 w-5" />
            Plant Disease Detection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!selectedFile ? (
            <div
              className="border-2 border-dashed border-plant/30 rounded-lg p-8 text-center hover:border-plant/50 transition-colors cursor-pointer bg-gradient-to-br from-plant-light/10 to-transparent"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              <Upload className="h-12 w-12 mx-auto text-plant/60 mb-4" />
              <p className="text-lg font-medium text-plant mb-2">
                Upload Plant Image
              </p>
              <p className="text-muted-foreground mb-4">
                Drag and drop an image here, or click to select
              </p>
              <Button variant="plant" size="lg">
                Choose Image
              </Button>
              <input
                id="fileInput"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={previewUrl!}
                  alt="Plant preview"
                  className="w-full h-64 object-cover rounded-lg shadow-earth"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={resetUpload}
                  className="absolute top-2 right-2"
                >
                  Remove
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="hero"
                  size="lg"
                  onClick={analyzePlant}
                  disabled={isAnalyzing}
                  className="flex-1"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Plant Health'
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {diagnosis && (
        <Card className="border-earth/20 shadow-earth">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="text-earth">Diagnosis Results</span>
              <div className="flex items-center gap-2">
                <Badge className={getSeverityColor(diagnosis.severity)}>
                  {getSeverityIcon(diagnosis.severity)}
                  {diagnosis.severity} Risk
                </Badge>
                <Badge variant="outline">
                  {diagnosis.confidence}% Confidence
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className={diagnosis.disease === 'Healthy Plant' ? 'border-plant/30 bg-plant-light/10' : 'border-warning/30 bg-warning/10'}>
              <AlertDescription>
                <strong>Condition:</strong> {diagnosis.disease}
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-earth mb-2">Symptoms Observed</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  {diagnosis.symptoms.map((symptom, index) => (
                    <li key={index}>{symptom}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-earth mb-2">Prevention</h4>
                <p className="text-sm text-muted-foreground">
                  {diagnosis.prevention}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-earth mb-2">Recommended Treatment</h4>
              <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                {diagnosis.treatment}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};