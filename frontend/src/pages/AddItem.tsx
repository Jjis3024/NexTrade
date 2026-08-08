import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  Package,
  MapPin,
  FileText,
  RefreshCw,
  Save,
} from "lucide-react";

// ---------------------------------------------------
// Types
// ---------------------------------------------------

interface FormState {
  productName: string;
  category: string;
  condition: string;
  location: string;
  description: string;
  desiredExchange: string;
}

interface FormErrors {
  productName?: string;
  category?: string;
  condition?: string;
  location?: string;
  description?: string;
  desiredExchange?: string;
}

const CATEGORY_OPTIONS = [
  "Electronics",
  "Fashion & Accessories",
  "Books & Stationery",
  "Furniture",
  "Sports & Outdoors",
  "Toys & Games",
  "Vehicles",
  "Other",
];

const CONDITION_OPTIONS = ["New", "Like New", "Good", "Fair"];

const IMAGE_SLOTS = 5;

// ---------------------------------------------------
// Reusable: Section wrapper card
// ---------------------------------------------------

interface SectionCardProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  icon,
  children,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
      <div className="flex items-start gap-3 mb-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 text-blue-600 shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};

// ---------------------------------------------------
// Reusable: Image upload box
// ---------------------------------------------------

interface ImageUploadBoxProps {
  index: number;
  imageUrl: string | null;
  onSelect: (index: number, file: File) => void;
}

const ImageUploadBox: React.FC<ImageUploadBoxProps> = ({
  index,
  imageUrl,
  onSelect,
}) => {
  const inputId = `image-upload-${index}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelect(index, file);
    }
  };

  return (
    <label
      htmlFor={inputId}
      className="group relative flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/50 hover:border-blue-400 transition-colors cursor-pointer overflow-hidden"
    >
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Product upload ${index + 1}`}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-center px-2">
          <ImagePlus className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors mb-2" />
          <span className="text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors">
            Upload Image
          </span>
        </div>
      )}
    </label>
  );
};

// ---------------------------------------------------
// Main Page: AddItem
// ---------------------------------------------------

import api from "../services/api";

const AddItem: React.FC = () => {
  const [formData, setFormData] = useState<FormState>({
    productName: "",
    category: "",
    condition: "",
    location: "",
    description: "",
    desiredExchange: "",
  });
  const navigate = useNavigate();

  const [imageFiles, setImageFiles] = useState<(File | null)[]>(
    Array(IMAGE_SLOTS).fill(null)
  );
  const [previewUrls, setPreviewUrls] = useState<(string | null)[]>(
    Array(IMAGE_SLOTS).fill(null)
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    field: keyof FormState,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageSelect = (index: number, file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrls((prev) => {
      const updated = [...prev];
      updated[index] = objectUrl;
      return updated;
    });
    setImageFiles((prev) => {
      const updated = [...prev];
      updated[index] = file;
      return updated;
    });
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.productName.trim()) {
      newErrors.productName = "Product name is required.";
    }
    if (!formData.category.trim()) {
      newErrors.category = "Please select a category.";
    }
    if (!formData.condition.trim()) {
      newErrors.condition = "Please select a condition.";
    }
    if (!formData.location.trim()) {
      newErrors.location = "Location is required.";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    }
    if (!formData.desiredExchange.trim()) {
      newErrors.desiredExchange = "Please describe what you'd like in exchange.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePublish = async () => {
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      let uploadedImageUrls: string[] = [];

      const selectedFiles = imageFiles.filter((file): file is File => file !== null);
      if (selectedFiles.length > 0) {
        const uploadData = new FormData();
        selectedFiles.forEach((file) => {
          uploadData.append("files", file);
        });

        const uploadRes = await api.post("/upload/images", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        uploadedImageUrls = uploadRes.data.urls || [];
      }

      await api.post("/items/", {
        title: formData.productName,
        category: formData.category,
        condition: formData.condition,
        location: formData.location,
        description: formData.description,
        desired_exchange: formData.desiredExchange,
        images: uploadedImageUrls,
      });

      alert("Item listed successfully!");
      navigate("/dashboard");
    } catch (error: any) {
      alert(error.response?.data?.detail || "Failed to create listing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/dashboard");
  };


  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* DashboardNavbar would be rendered here in the real app */}
   

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Add New Item
          </h1>
          <p className="text-slate-500 mt-1.5">
            Add a product you'd like to trade with other users.
          </p>
        </div>

        <div className="space-y-6">
          {/* Product Images */}
          <SectionCard
            title="Product Images"
            subtitle="Add up to 5 photos to help others recognize your item."
            icon={<ImagePlus className="w-5 h-5" />}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {previewUrls.map((imageUrl, index) => (
                <ImageUploadBox
                  key={index}
                  index={index}
                  imageUrl={imageUrl}
                  onSelect={handleImageSelect}
                />
              ))}

            </div>
          </SectionCard>

          {/* Product Information */}
          <SectionCard
            title="Product Information"
            subtitle="Tell buyers exactly what you're offering."
            icon={<Package className="w-5 h-5" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              {/* Product Name */}
              <div className="md:col-span-2">
                <label
                  htmlFor="productName"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Product Name
                </label>
                <input
                  id="productName"
                  type="text"
                  value={formData.productName}
                  onChange={(e) => handleChange("productName", e.target.value)}
                  placeholder="e.g. Acoustic Guitar"
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.productName
                      ? "border-red-300 focus:ring-red-200"
                      : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
                  }`}
                />
                {errors.productName && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.productName}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 transition-colors ${
                    formData.category ? "text-slate-800" : "text-slate-400"
                  } ${
                    errors.category
                      ? "border-red-300 focus:ring-red-200"
                      : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
                  }`}
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option} className="text-slate-800">
                      {option}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.category}
                  </p>
                )}
              </div>

              {/* Condition */}
              <div>
                <label
                  htmlFor="condition"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Condition
                </label>
                <select
                  id="condition"
                  value={formData.condition}
                  onChange={(e) => handleChange("condition", e.target.value)}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 transition-colors ${
                    formData.condition ? "text-slate-800" : "text-slate-400"
                  } ${
                    errors.condition
                      ? "border-red-300 focus:ring-red-200"
                      : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
                  }`}
                >
                  <option value="" disabled>
                    Select condition
                  </option>
                  {CONDITION_OPTIONS.map((option) => (
                    <option key={option} value={option} className="text-slate-800">
                      {option}
                    </option>
                  ))}
                </select>
                {errors.condition && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.condition}
                  </p>
                )}
              </div>

              {/* Location */}
              <div className="md:col-span-2">
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Location
                  </span>
                </label>
                <input
                  id="location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  placeholder="e.g. Kozhikode, Kerala"
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                    errors.location
                      ? "border-red-300 focus:ring-red-200"
                      : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
                  }`}
                />
                {errors.location && (
                  <p className="text-xs text-red-500 mt-1.5">
                    {errors.location}
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          {/* Description */}
          <SectionCard
            title="Description"
            subtitle="Give a clear, honest overview of your item."
            icon={<FileText className="w-5 h-5" />}
          >
            <textarea
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Describe your product..."
              rows={5}
              className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none ${
                errors.description
                  ? "border-red-300 focus:ring-red-200"
                  : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
              }`}
            />
            {errors.description && (
              <p className="text-xs text-red-500 mt-1.5">
                {errors.description}
              </p>
            )}
          </SectionCard>

          {/* Desired Exchange */}
          <SectionCard
            title="Desired Exchange"
            subtitle="What would you like to trade this for?"
            icon={<RefreshCw className="w-5 h-5" />}
          >
            <textarea
              value={formData.desiredExchange}
              onChange={(e) =>
                handleChange("desiredExchange", e.target.value)
              }
              placeholder={"Example:\nGaming Laptop\niPhone\nBicycle\nBooks"}
              rows={5}
              className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none ${
                errors.desiredExchange
                  ? "border-red-300 focus:ring-red-200"
                  : "border-slate-200 focus:ring-blue-200 focus:border-blue-400"
              }`}
            />
            {errors.desiredExchange && (
              <p className="text-xs text-red-500 mt-1.5">
                {errors.desiredExchange}
              </p>
            )}
          </SectionCard>

          {/* Buttons */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2 pb-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? "Publishing..." : "Publish Listing"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddItem;