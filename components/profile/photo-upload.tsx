"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Star, Trash2, Loader2, Upload, X, ImagePlus } from "lucide-react";

export interface PhotoUploadProps {
  profileId: string;
  initialPhotos: Array<{
    id: string;
    url: string;
    isPrimary: boolean;
    uploadedAt: Date;
  }>;
}

const MAX_PHOTOS = 5;
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function PhotoUpload({ profileId, initialPhotos }: PhotoUploadProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState(initialPhotos);
  const [preview, setPreview] = useState<{ file: File; dataUrl: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [settingPrimaryId, setSettingPrimaryId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const atLimit = photos.length >= MAX_PHOTOS;

  // ── File selection & validation ──────────────────────────────────────────

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast({
          title: "Unsupported file type",
          description: "Please select a JPEG, PNG, or WebP image.",
          variant: "destructive",
        });
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        toast({
          title: "File too large",
          description: "Maximum photo size is 5 MB.",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview({ file, dataUrl: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    },
    [toast]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset so the same file can be re-selected
    e.target.value = "";
  };

  // ── Drag-and-drop ────────────────────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  // ── Upload confirmed preview ─────────────────────────────────────────────

  const uploadPhoto = async () => {
    if (!preview) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("photo", preview.file);

      const res = await fetch(`/api/profiles/${profileId}/photos`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Upload failed");
      }

      const { photo } = await res.json();

      setPhotos((prev) => {
        // If the new photo came back as primary (first photo), clear others
        if (photo.isPrimary) {
          return [...prev.map((p) => ({ ...p, isPrimary: false })), photo];
        }
        return [...prev, photo];
      });
      setPreview(null);

      toast({ title: "Photo uploaded", description: "Your photo has been added to your profile." });
      router.refresh();
    } catch (err) {
      toast({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const cancelPreview = () => setPreview(null);

  // ── Set primary ──────────────────────────────────────────────────────────

  const setPrimary = async (photoId: string) => {
    setSettingPrimaryId(photoId);
    try {
      const res = await fetch(`/api/profiles/${profileId}/photos`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId, action: "set_primary" }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to set primary");
      }

      setPhotos((prev) =>
        prev.map((p) => ({ ...p, isPrimary: p.id === photoId }))
      );
      toast({ title: "Primary photo updated" });
      router.refresh();
    } catch (err) {
      toast({
        title: "Failed to set primary",
        description: err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setSettingPrimaryId(null);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────

  const deletePhoto = async (photoId: string) => {
    setDeletingId(photoId);
    try {
      const res = await fetch(`/api/profiles/${profileId}/photos`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to delete photo");
      }

      const deletedWasPrimary = photos.find((p) => p.id === photoId)?.isPrimary;

      setPhotos((prev) => {
        const remaining = prev.filter((p) => p.id !== photoId);
        // If the deleted photo was primary, auto-promote the first remaining one
        if (deletedWasPrimary && remaining.length > 0) {
          return remaining.map((p, i) => ({ ...p, isPrimary: i === 0 }));
        }
        return remaining;
      });

      toast({ title: "Photo deleted" });
      router.refresh();
    } catch (err) {
      toast({
        title: "Failed to delete photo",
        description: err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Camera className="h-4 w-4" /> Profile Photos
        </CardTitle>
        <CardDescription>
          Photos make your profile <strong>3x more visible</strong> in search results.
          You can upload up to {MAX_PHOTOS} photos (JPEG, PNG, or WebP, max 5 MB each).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Photo grid */}
        {photos.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative aspect-square bg-muted rounded-lg overflow-hidden group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt="Profile photo"
                  className="w-full h-full object-cover"
                />

                {/* Primary badge */}
                {photo.isPrimary && (
                  <div className="absolute top-1 left-1">
                    <Badge variant="brand" className="text-xs gap-1">
                      <Star className="h-2.5 w-2.5 fill-current" /> Primary
                    </Badge>
                  </div>
                )}

                {/* Action overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                  {!photo.isPrimary && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-xs h-7 w-full"
                      disabled={settingPrimaryId === photo.id}
                      onClick={() => setPrimary(photo.id)}
                    >
                      {settingPrimaryId === photo.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        "Set as Primary"
                      )}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    className="text-xs h-7 w-full"
                    disabled={deletingId === photo.id}
                    onClick={() => deletePhoto(photo.id)}
                  >
                    {deletingId === photo.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <>
                        <Trash2 className="h-3 w-3 mr-1" /> Delete
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-sm text-muted-foreground">
            <Camera className="h-10 w-10 mx-auto mb-2 opacity-30" />
            No photos yet. Add a photo to make your profile stand out.
          </div>
        )}

        {/* Preview pane — shown after selecting a file, before uploading */}
        {preview && (
          <div className="border rounded-lg p-4 space-y-3 bg-muted/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Preview</p>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0"
                onClick={cancelPreview}
                disabled={uploading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-4 items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.dataUrl}
                alt="Preview"
                className="h-24 w-24 rounded-md object-cover border"
              />
              <div className="flex-1 space-y-1 text-sm text-muted-foreground">
                <p className="font-medium text-foreground truncate max-w-[200px]">
                  {preview.file.name}
                </p>
                <p>{(preview.file.size / 1024 / 1024).toFixed(2)} MB</p>
                <p>{preview.file.type}</p>
              </div>
            </div>
            <Button
              className="w-full"
              variant="brand"
              onClick={uploadPhoto}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Uploading…
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" /> Upload Photo
                </>
              )}
            </Button>
          </div>
        )}

        {/* Add photo drop zone — hidden when at limit or preview is showing */}
        {!preview && (
          <div>
            {atLimit ? (
              <p className="text-sm text-center text-muted-foreground">
                You have reached the maximum of {MAX_PHOTOS} photos. Delete a photo to add a new one.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={[
                  "w-full rounded-lg border-2 border-dashed transition-colors p-8",
                  "flex flex-col items-center gap-2 text-sm text-muted-foreground",
                  "hover:border-primary/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isDragging ? "border-primary bg-muted/50" : "border-muted-foreground/25",
                ].join(" ")}
              >
                <ImagePlus className="h-8 w-8 opacity-50" />
                <span>
                  <span className="font-medium text-foreground">Click to upload</span> or drag and drop
                </span>
                <span className="text-xs">JPEG, PNG, WebP · Max 5 MB</span>
                <span className="text-xs">
                  {MAX_PHOTOS - photos.length} of {MAX_PHOTOS} slots remaining
                </span>
              </button>
            )}
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleInputChange}
          disabled={atLimit}
        />
      </CardContent>
    </Card>
  );
}
