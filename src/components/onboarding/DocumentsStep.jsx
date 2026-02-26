import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, FileText, CheckCircle, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const documentTypes = [
  { id: "license", label: "Driver's License", desc: "Valid government-issued ID" },
  { id: "registration", label: "Vehicle Registration", desc: "Current registration document" },
  { id: "insurance", label: "Insurance Certificate", desc: "Proof of valid auto insurance" },
];

export default function DocumentsStep({ data, onChange, errors }) {
  const [uploading, setUploading] = useState({});

  const handleFileUpload = async (docType, file) => {
    if (!file) return;

    setUploading((prev) => ({ ...prev, [docType]: true }));
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${docType}_${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(path, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("documents")
        .getPublicUrl(path);

      onChange(docType, publicUrl);
      toast.success(`${documentTypes.find(d => d.id === docType).label} uploaded`);
    } catch (error) {
      toast.error("Failed to upload file", { description: error.message });
    } finally {
      setUploading((prev) => ({ ...prev, [docType]: false }));
    }
  };

  return (
    <div className="space-y-5">
      {documentTypes.map((doc) => (
        <div key={doc.id} className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <Label className="flex items-center gap-2 text-base font-semibold">
                <FileText className="w-4 h-4" />
                {doc.label} *
              </Label>
              <p className="text-xs text-gray-500 mt-1">{doc.desc}</p>
            </div>
            {data[doc.id] && !uploading[doc.id] && (
              <CheckCircle className="w-5 h-5 text-green-500" />
            )}
          </div>

          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => handleFileUpload(doc.id, e.target.files?.[0])}
            className="hidden"
            id={`upload-${doc.id}`}
            disabled={uploading[doc.id]}
          />
          
          <label htmlFor={`upload-${doc.id}`}>
            <Button
              variant={data[doc.id] ? "outline" : "default"}
              className="w-full"
              asChild
              disabled={uploading[doc.id]}
            >
              <span className="cursor-pointer">
                {uploading[doc.id] ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : data[doc.id] ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Uploaded - Click to replace
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload {doc.label}
                  </>
                )}
              </span>
            </Button>
          </label>
          
          {errors[doc.id] && <p className="text-sm text-red-500 mt-2">{errors[doc.id]}</p>}
        </div>
      ))}

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
        <p className="text-sm text-amber-900">
          <strong>⚠️ Important:</strong> All documents will be reviewed within 24-48 hours. Please ensure they are clear and legible.
        </p>
      </div>
    </div>
  );
}