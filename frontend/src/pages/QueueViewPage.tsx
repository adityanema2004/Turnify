import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQueueItems, serveNext } from "../api/queue.api";
import { getResources } from "../api/resource.api";
import type { QueueItem } from "../types/queue";
import type { Resource } from "../types/resource";
import QueueItemCard from "../components/queue/QueueItemCard";
import SectionHeader from "../components/queue/SectionHeader";
import ResourceSelector from "../components/queue/ResourceSelector";
import AppLayout from "../components/AppLayout";

export default function QueueViewPage() {

  const { businessId, queueId } = useParams<{
    businessId: string;
    queueId: string;
  }>();

  const navigate = useNavigate();

  const [items, setItems] = useState<QueueItem[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [servingLoading, setServingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resourceRefreshKey, setResourceRefreshKey] = useState(0);

  const isInvalidRoute = !businessId || !queueId;

  const loadQueue = useCallback(async () => {
    if (!queueId) return;

    try {
      const data = await getQueueItems(queueId);
      setItems(data);
    } catch (err) {
      console.error("Queue load error:", err);
    }
  }, [queueId]);

  const loadResources = useCallback(async () => {
    if (!businessId) return;

    try {
      const data = await getResources(businessId);
      setResources(data);
    } catch (err) {
      console.error("Resource load error:", err);
    }
  }, [businessId]);

  useEffect(() => {
    if (!queueId || !businessId) return;

    setLoading(true);
    Promise.all([loadQueue(), loadResources()]).finally(() => setLoading(false));
  }, [loadQueue, loadResources, queueId, businessId]);

  useEffect(() => {
    if (!queueId) return;

    const interval = setInterval(() => {
      if (!servingLoading) {
        loadQueue();
        loadResources();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [loadQueue, loadResources, servingLoading, queueId]);

  const refreshAll = async () => {
    await Promise.all([loadQueue(), loadResources()]);
    setResourceRefreshKey((prev) => prev + 1);
  };

  const handleServeNext = async () => {
    if (!selectedResource || !queueId) return;

    setServingLoading(true);
    setError(null);

    try {
      await serveNext(queueId, selectedResource);
      setSelectedResource(null);
      await refreshAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not serve the next customer");
    } finally {
      setServingLoading(false);
    }
  };

  const waitingItems = items.filter((item) => item.status === "WAITING");
  const servingItems = items.filter((item) => item.status === "SERVING");

  if (isInvalidRoute) {
    return (
      <AppLayout>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "300px",
          fontSize: "14px",
          fontWeight: 500,
          color: "rgba(30,30,30,0.4)",
          fontFamily: "'Outfit', sans-serif",
        }}>
          Invalid route
        </div>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "300px",
          gap: "10px",
          fontFamily: "'Outfit', sans-serif",
        }}>
          <SpinnerIcon />
          <span style={{
            fontSize: "14px",
            fontWeight: 500,
            color: "rgba(30,30,30,0.4)",
          }}>
            Loading queue...
          </span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div style={{
        maxWidth: "860px",
        margin: "0 auto",
        fontFamily: "'Outfit', sans-serif",
      }}>
        <button
          onClick={() => navigate(`/business/${businessId}/dashboard`)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 14px",
            borderRadius: "9px",
            border: "1px solid rgba(0,0,0,0.08)",
            background: "rgba(0,0,0,0.03)",
            color: "rgba(30,30,30,0.5)",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "'Outfit', sans-serif",
            transition: "all 0.18s",
            marginBottom: "24px",
          }}
        >
          <BackArrowIcon />
          Back to Dashboard
        </button>

        <div style={{ marginBottom: "28px" }}>
          <h1 style={{
            fontSize: "26px",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: "#111",
            margin: 0,
          }}>
            Today's Queue
          </h1>
          <p style={{
            fontSize: "14px",
            fontWeight: 500,
            color: "rgba(30,30,30,0.4)",
            margin: "6px 0 0",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}>
            <LiveDot />
            Urgent customers rise to the top, and preferred-resource customers stay waiting until the matching resource is selected
          </p>
        </div>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "12px",
          marginBottom: "18px",
          padding: "18px 20px",
          borderRadius: "14px",
          background: "#ffffff",
          border: "1.5px solid rgba(0,0,0,0.08)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}>
          <ResourceSelector
            businessId={businessId!}
            onSelect={(id) => setSelectedResource(id)}
            refreshKey={resourceRefreshKey}
          />

          <button
            onClick={handleServeNext}
            disabled={!selectedResource || servingLoading || waitingItems.length === 0}
            style={{
              padding: "10px 22px",
              borderRadius: "10px",
              border: "none",
              background: (!selectedResource || waitingItems.length === 0)
                ? "rgba(0,0,0,0.08)"
                : "linear-gradient(135deg, #fb923c, #f97316)",
              color: (!selectedResource || waitingItems.length === 0)
                ? "rgba(30,30,30,0.3)"
                : "#fff",
              fontSize: "14px",
              fontWeight: 650,
              cursor: (!selectedResource || servingLoading || waitingItems.length === 0)
                ? "not-allowed"
                : "pointer",
              fontFamily: "'Outfit', sans-serif",
              boxShadow: (!selectedResource || waitingItems.length === 0)
                ? "none"
                : "0 2px 10px rgba(251,146,60,0.3)",
              display: "flex",
              alignItems: "center",
              gap: "7px",
            }}
          >
            {servingLoading && <SmallSpinner />}
            {servingLoading ? "Serving..." : "Serve Next Eligible"}
          </button>
        </div>

        {error && (
          <div style={{
            marginBottom: "24px",
            padding: "12px 14px",
            borderRadius: "12px",
            background: "rgba(239,68,68,0.07)",
            border: "1px solid rgba(239,68,68,0.2)",
            color: "#dc2626",
            fontSize: "13.5px",
            fontWeight: 600,
          }}>
            {error}
          </div>
        )}

        <section style={{ marginBottom: "36px" }}>
          <SectionHeader title="Waiting" count={waitingItems.length} />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {waitingItems.length === 0 ? (
              <EmptyState message="No customers waiting" icon={<EmptyQueueIcon />} />
            ) : (
              waitingItems.map((item) => (
                <QueueItemCard
                  key={item.queueItemId}
                  item={item}
                  queueId={queueId}
                  selectedResourceId={selectedResource}
                  resources={resources}
                  onRefresh={refreshAll}
                />
              ))
            )}
          </div>
        </section>

        <section>
          <SectionHeader title="Serving" count={servingItems.length} />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {servingItems.length === 0 ? (
              <EmptyState message="No customers being served" icon={<EmptyServingIcon />} />
            ) : (
              servingItems.map((item) => (
                <QueueItemCard
                  key={item.queueItemId}
                  item={item}
                  resources={resources}
                  onRefresh={refreshAll}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

function EmptyState({ message, icon }: { message: string; icon: React.ReactNode }) {
  return (
    <div style={{
      padding: "32px 20px",
      borderRadius: "14px",
      border: "1.5px dashed rgba(0,0,0,0.1)",
      background: "rgba(0,0,0,0.01)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "10px",
      fontFamily: "'Outfit', sans-serif",
    }}>
      <div style={{ color: "rgba(30,30,30,0.2)" }}>
        {icon}
      </div>
      <span style={{
        fontSize: "14px",
        fontWeight: 500,
        color: "rgba(30,30,30,0.35)",
      }}>
        {message}
      </span>
    </div>
  );
}

function BackArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function LiveDot() {
  return (
    <span style={{
      display: "inline-block",
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: "#22c55e",
      boxShadow: "0 0 6px rgba(34,197,94,0.5)",
      animation: "pulse-dot 2s ease-in-out infinite",
    }}>
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      `}</style>
    </span>
  );
}

function EmptyQueueIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect x="5" y="9" width="22" height="3.5" rx="1.75" fill="currentColor"/>
      <rect x="5" y="14.5" width="16" height="3.5" rx="1.75" fill="currentColor" opacity="0.5"/>
      <rect x="5" y="20" width="10" height="3.5" rx="1.75" fill="currentColor" opacity="0.25"/>
    </svg>
  );
}

function EmptyServingIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="14" r="5" stroke="currentColor" strokeWidth="2"/>
      <path d="M6 28c0-5.52 4.48-10 10-10s10 4.48 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="9" cy="9" r="7" stroke="rgba(0,0,0,0.1)" strokeWidth="2"/>
      <path d="M9 2a7 7 0 015.7 2.9" stroke="#fb923c" strokeWidth="2" strokeLinecap="round"/>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </svg>
  );
}

function SmallSpinner() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="7" cy="7" r="5" stroke="rgba(255,255,255,0.3)" strokeWidth="1.8"/>
      <path d="M7 2a5 5 0 014 2" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
