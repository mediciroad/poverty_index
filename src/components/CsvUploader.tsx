import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const CsvUploader = () => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data, error } = await supabase.functions.invoke('import-census-data', {
        body: formData,
      });

      if (error) throw error;

      toast.success('CSV data imported successfully');
      console.log('Import response:', data);
    } catch (error) {
      console.error('Error uploading CSV:', error);
      toast.error('Failed to import CSV data');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-4">
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="hidden"
        id="csv-upload"
        disabled={isUploading}
      />
      <label htmlFor="csv-upload">
        <Button 
          asChild 
          disabled={isUploading}
          className="cursor-pointer"
        >
          <span>
            {isUploading ? 'Importing...' : 'Import CSV Data'}
          </span>
        </Button>
      </label>
    </div>
  );
};

export default CsvUploader;