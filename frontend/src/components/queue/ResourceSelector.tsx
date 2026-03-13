import { useEffect, useState } from "react";
import type { Resource } from "../../types/resource";
import { getAvailableResources } from "../../api/resource.api";

interface Props {
  businessId: string;
  onSelect: (resourceId: string | null) => void;
  refreshKey: number;
}

const ResourceSelector = ({
  businessId,
  onSelect,
  refreshKey
}: Props) => {

  const [resources, setResources] = useState<Resource[]>([]);
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    const loadResources = async () => {
      try {
        const data = await getAvailableResources(businessId);
        setResources(data);

        // Reset selection whenever list refreshes
        setSelected("");
        onSelect(null);

      } catch (error) {
        console.error("Failed to load resources:", error);
      }
    };

    loadResources();
  }, [businessId, refreshKey]); // 🔥 IMPORTANT

  return (
    <select
      value={selected}
      onChange={(e) => {
        const value = e.target.value;
        setSelected(value);
        onSelect(value || null);
      }}
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
    >
      <option value="">
        {resources.length === 0
          ? "No Available Resources"
          : "Select Resource"}
      </option>

      {resources.map((resource) => (
        <option
          key={resource.resourceId}
          value={resource.resourceId}
        >
          {resource.name}
        </option>
      ))}
    </select>
  );
};

export default ResourceSelector;