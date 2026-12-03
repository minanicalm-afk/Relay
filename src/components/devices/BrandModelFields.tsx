"use client";

import { useState } from "react";
import { brandsFor, modelsFor, OTHER_DEVICE, type CatalogBrand } from "@/lib/device-catalog";
import type { DeviceCategory } from "@/lib/pricing";

type Props = {
  category: DeviceCategory | "";
  brand: string;
  model: string;
  onChange: (value: { brand: string; model: string }) => void;
  brandRequired?: boolean;
  allowAny?: boolean;
  idPrefix?: string;
  brandError?: string;
};

function sameName(left: string, right: string) {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}

function knownName(names: string[], value: string) {
  return names.find((name) => sameName(name, value)) ?? "";
}

function readSelection(category: DeviceCategory | "", brand: string, model: string) {
  const brandNames = brandsFor(category).map((item) => item.name);
  const knownBrand = knownName(brandNames, brand);
  const brandChoice = !brand.trim() ? "" : knownBrand || OTHER_DEVICE;
  const customBrand = brandChoice === OTHER_DEVICE ? brand : "";
  const modelNames = knownBrand ? modelsFor(category, knownBrand) : [];
  const knownModel = knownName(modelNames, model);
  const modelChoice = !model.trim() ? "" : knownModel || OTHER_DEVICE;
  const customModel = modelChoice === OTHER_DEVICE ? model : "";
  return { brandChoice, customBrand, modelChoice, customModel };
}

function storedValue(choice: string, custom: string) {
  if (choice === OTHER_DEVICE) return custom.trim();
  return choice;
}

export function BrandModelFields({
  category,
  brand,
  model,
  onChange,
  brandRequired = false,
  allowAny = false,
  idPrefix = "device",
  brandError,
}: Props) {
  const [selection, setSelection] = useState(() => readSelection(category, brand, model));
  const brands: CatalogBrand[] = brandsFor(category);
  const selectedBrand = selection.brandChoice === OTHER_DEVICE ? "" : selection.brandChoice;
  const models = modelsFor(category, selectedBrand);
  const brandId = `${idPrefix}-brand`;
  const modelId = `${idPrefix}-model`;

  function emit(next: typeof selection) {
    setSelection(next);
    onChange({
      brand: storedValue(next.brandChoice, next.customBrand),
      model: storedValue(next.modelChoice, next.customModel),
    });
  }

  function chooseBrand(value: string) {
    emit({ brandChoice: value, customBrand: "", modelChoice: "", customModel: "" });
  }

  function chooseModel(value: string) {
    emit({ ...selection, modelChoice: value, customModel: "" });
  }

  const brandLabel = brandRequired ? "Brand *" : "Brand";
  const modelLabel = "Model";

  return (
    <>
      <div>
        <label className="field-label" htmlFor={brandId}>{brandLabel}</label>
        <select
          id={brandId}
          className="field-input"
          value={selection.brandChoice}
          disabled={!category}
          onChange={(event) => chooseBrand(event.target.value)}
        >
          <option value="">{category ? (allowAny ? "Any brand" : "Select a brand") : "Select a device type first"}</option>
          {brands.map((item) => (
            <option key={item.name} value={item.name}>{item.name}</option>
          ))}
          {category && <option value={OTHER_DEVICE}>Other / not listed</option>}
        </select>
        {selection.brandChoice === OTHER_DEVICE && (
          <input
            className="field-input mt-2"
            aria-label="Brand name"
            placeholder="Type the brand"
            value={selection.customBrand}
            onChange={(event) => emit({ ...selection, customBrand: event.target.value })}
          />
        )}
        {brandError && <p className="field-error">{brandError}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor={modelId}>{modelLabel}{brandRequired ? " (optional)" : ""}</label>
        <select
          id={modelId}
          className="field-input"
          value={selection.modelChoice}
          disabled={!category || !selection.brandChoice || (selection.brandChoice !== OTHER_DEVICE && models.length === 0)}
          onChange={(event) => chooseModel(event.target.value)}
        >
          <option value="">
            {!selection.brandChoice
              ? allowAny ? "Any model" : "Select a brand first"
              : models.length === 0 && selection.brandChoice !== OTHER_DEVICE
                ? "No model list for this brand"
                : allowAny ? "Any model" : "Not sure / not listed"}
          </option>
          {models.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
          {selection.brandChoice && <option value={OTHER_DEVICE}>Other model</option>}
        </select>
        {selection.modelChoice === OTHER_DEVICE && (
          <input
            className="field-input mt-2"
            aria-label="Model name"
            placeholder="Type the model"
            value={selection.customModel}
            onChange={(event) => emit({ ...selection, customModel: event.target.value })}
          />
        )}
      </div>
    </>
  );
}
