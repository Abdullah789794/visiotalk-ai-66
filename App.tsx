import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ProIcon } from './components/icons/ProIcon';
import LeftToolbar from './components/LeftToolbar';
import RightSidebar from './components/RightSidebar';
import Chatbot from './components/Chatbot';
import ImageGenerator from './components/ImageGenerator';
import SpeechStudio from './components/SpeechStudio';
import VideoStudio from './components/VideoStudio';
import ImageEditor from './components/ImageEditor';
import { Tool } from './types';
import { generateImage, editImage, generateAndPollVideo } from './services/geminiService';
import AdBanner from './components/AdBanner';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>(Tool.Chatbot);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  // State for Image Generator
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [editedText, setEditedText] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState<string>('');

  // State for Video Generator
  const [generatedVideos, setGeneratedVideos] = useState<string[] | null>(null);

  // State for Image Editor Modal
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [imageToEdit, setImageToEdit] = useState<{b64: string, type: string} | null>(null);

  // Store last request for retry functionality
  const lastRequestRef = useRef<(() => void) | null>(null);


  const handleGenerateImage = useCallback(async (prompt: string, aspectRatio: string, model: string) => {
    lastRequestRef.current = () => handleGenerateImage(prompt, aspectRatio, model);
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setEditedText(null);
    setImagePrompt(prompt);
    setLoadingMessage('Generating your image...');
    try {
      const imageUrl = await generateImage(prompt, aspectRatio, model);
      setGeneratedImage(imageUrl);
      lastRequestRef.current = null; // Clear on success
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleEditImage = useCallback(async (prompt: string, imageBase64: string, mimeType: string) => {
    lastRequestRef.current = () => handleEditImage(prompt, imageBase64, mimeType);
    setIsLoading(true);
    setError(null);
    // Do not clear the generated image so the user sees what they are editing
    // setGeneratedImage(null); 
    setEditedText(null);
    setImagePrompt(prompt);
    setLoadingMessage('Editing your image...');
    try {
      const { text, image } = await editImage(prompt, imageBase64.split(',')[1], mimeType);
      if(image) {
          setGeneratedImage(image);
      }
      if(text){
          setEditedText(text);
      }
      lastRequestRef.current = null; // Clear on success
    } catch (err) {
       setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleGenerateVideo = useCallback(async (prompt: string, model: string, numberOfVideos: number, image?: { b64: string, type: string }) => {
    lastRequestRef.current = () => handleGenerateVideo(prompt, model, numberOfVideos, image);
    setIsLoading(true);
    setError(null);
    setGeneratedVideos(null);
    setLoadingMessage('Initializing video generator...');
    try {
        const imagePayload = image ? { imageBase64: image.b64, mimeType: image.type } : undefined;
        const videoUrls = await generateAndPollVideo(prompt, model, numberOfVideos, (message) => {
            setLoadingMessage(message);
        }, imagePayload);
        setGeneratedVideos(videoUrls);
        lastRequestRef.current = null; // Clear on success
    } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (lastRequestRef.current) {
        lastRequestRef.current();
    }
  }, []);

  const handleOpenEditor = useCallback((imageBase64: string, mimeType: string) => {
    setImageToEdit({ b64: imageBase64, type: mimeType });
    setIsEditorOpen(true);
  }, []);

  const handleCloseEditor = useCallback(() => {
    setIsEditorOpen(false);
    setImageToEdit(null); // Clear image data when closing
  }, []);

  const handleConfirmEdit = useCallback((prompt: string, imageBase64: string, mimeType: string) => {
      handleCloseEditor();
      // Allow a brief moment for the modal to close before starting the generation
      setTimeout(() => {
        handleEditImage(prompt, imageBase64, mimeType);
      }, 100);
  }, [handleEditImage, handleCloseEditor]);


  const renderActiveTool = () => {
    switch (activeTool) {
      case Tool.Chatbot:
        return <Chatbot />;
      case Tool.ImageGenerator:
        return <ImageGenerator generatedImage={generatedImage} isLoading={isLoading} error={error} editedText={editedText} loadingMessage={loadingMessage} onRetry={handleRetry} imagePrompt={imagePrompt} onOpenEditor={handleOpenEditor} />;
      case Tool.SpeechStudio:
        return <SpeechStudio />;
      case Tool.VideoStudio:
        return <VideoStudio generatedVideos={generatedVideos} isLoading={isLoading} loadingMessage={loadingMessage} error={error} onRetry={handleRetry} />;
      default:
        return <div className="text-center">Select a tool</div>;
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0a0a0a] text-white font-sans flex flex-col">
      <header className="flex items-center justify-between text-center py-4 px-6 border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-20">
        <div className="w-1/3 flex justify-start">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-purple-500 rounded-lg flex items-center justify-center">
                  <ProIcon className="w-7 h-7 text-white" />
              </div>
              <span>VisioTalk AI</span>
              <span className="text-sm font-semibold text-teal-300 bg-teal-800/50 px-2 py-0.5 rounded-full border border-teal-500/50">PRO</span>
            </h1>
        </div>
        <div className="w-1/3 flex justify-center text-lg font-semibold text-gray-300">
            <p>{activeTool}</p>
        </div>
        <div className="w-1/3 flex items-center justify-end">
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <LeftToolbar activeTool={activeTool} setActiveTool={setActiveTool} />
        
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          {renderActiveTool()}
        </main>

        <RightSidebar
          activeTool={activeTool}
          onGenerateImage={handleGenerateImage}
          onEditImage={handleEditImage}
          onGenerateVideo={handleGenerateVideo}
          isLoading={isLoading}
          onOpenEditor={handleOpenEditor}
        />
      </div>

      {isEditorOpen && imageToEdit && (
        <ImageEditor
          image={imageToEdit}
          onClose={handleCloseEditor}
          onEditImage={handleConfirmEdit}
          isLoading={isLoading}
        />
      )}

      <footer className="w-full p-4 border-t border-white/10 bg-black/20">
        <AdBanner
          orientation="horizontal"
          imageUrl="https://picsum.photos/seed/visiotalk-footer/400/200"
          headline="Supercharge Your Workflow with VisioTalk APIs"
          description="Integrate the power of Gemini into your own applications."
          ctaText="Explore APIs"
          linkUrl="#"
        />
      </footer>
    </div>
  );
};

export default App;
