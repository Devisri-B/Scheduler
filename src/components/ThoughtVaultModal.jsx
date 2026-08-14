import React, { useState } from 'react';
import { Archive, X, Trash2, CheckCircle2 } from 'lucide-react';

export default function ThoughtVaultModal({
  isOpen,
  onClose,
  vaultItems,
  onAddThought,
  onToggleItemComplete,
  onEditItem,
  onClearVault,
  onDeleteItem
}) {
  const [newThoughtText, setNewThoughtText] = useState('');

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 99999
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '540px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '2rem',
          boxShadow: '0 20px 50px rgba(0,0,0,0.22)',
          margin: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Archive size={22} color="#C2410C" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#1E293B' }}>
              AFTER 6 PM THOUGHT VAULT
            </h2>
          </div>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Info Callout Box */}
        <div
          style={{
            backgroundColor: '#FFF7ED',
            border: '1px solid #FED7AA',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            marginBottom: '1.25rem',
            fontSize: '0.88rem',
            color: '#9A3412',
            lineHeight: '1.45'
          }}
        >
          All thoughts captured during drift moments are safely saved here so your mind stays 100% focused on current work until 6 PM.
        </div>

        {/* Add New Thought Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (newThoughtText.trim()) {
              onAddThought && onAddThought(newThoughtText.trim());
              setNewThoughtText('');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}
        >
          <textarea
            placeholder="Capture a thought for later (e.g. Pay bills, Call friend)..."
            value={newThoughtText}
            onChange={(e) => setNewThoughtText(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              fontSize: '0.88rem',
              fontWeight: '600',
              fontFamily: 'inherit',
              resize: 'vertical',
              minHeight: '75px',
              overflowY: 'auto',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            style={{
              alignSelf: 'flex-end',
              backgroundColor: '#EA580C',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '0.55rem 1.25rem',
              fontWeight: '800',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            Save Thought
          </button>
        </form>

        {/* Vault Items List */}
        <div style={{ marginBottom: '1.5rem' }}>
          {vaultItems.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '2rem 1rem',
                backgroundColor: '#F8FAFC',
                border: '1px dashed #CBD5E1',
                borderRadius: '12px'
              }}
            >
              <CheckCircle2 size={32} color="#10B981" style={{ marginBottom: '0.5rem' }} />
              <p style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1E293B', margin: '0 0 0.25rem 0' }}>
                Your Vault is Clean!
              </p>
              <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0 }}>
                No pending distracting thoughts vaulted right now.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '320px', overflowY: 'auto' }}>
              {vaultItems.map((item, idx) => (
                <VaultItemRow
                  key={idx}
                  item={item}
                  idx={idx}
                  onToggleComplete={() => onToggleItemComplete && onToggleItemComplete(idx)}
                  onEditItem={(newNote) => onEditItem && onEditItem(idx, newNote)}
                  onDeleteItem={() => onDeleteItem && onDeleteItem(idx)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '0.85rem',
            width: '100%'
          }}
        >
          {vaultItems.length > 0 && (
            <button
              type="button"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                color: '#475569',
                fontWeight: '700',
                padding: '0.75rem 1.25rem',
                borderRadius: '10px',
                fontSize: '0.9rem',
                cursor: 'pointer'
              }}
              onClick={onClearVault}
            >
              Clear All Vault Items
            </button>
          )}

          <button
            type="button"
            style={{
              backgroundColor: '#15803D',
              border: 'none',
              color: '#FFFFFF',
              fontWeight: '700',
              padding: '0.75rem 1.35rem',
              borderRadius: '10px',
              fontSize: '0.95rem',
              cursor: 'pointer'
            }}
            onClick={onClose}
          >
            Close Vault
          </button>
        </div>
      </div>
    </div>
  );
}

function VaultItemRow({ item, idx, onToggleComplete, onEditItem, onDeleteItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(item.note || item.text || item.reason || '');

  if (isEditing) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.6rem',
          backgroundColor: '#FFFFFF',
          border: '2px solid #16A34A',
          borderRadius: '12px',
          padding: '0.9rem',
          boxShadow: '0 4px 12px rgba(22, 163, 74, 0.15)'
        }}
      >
        <label style={{ fontSize: '0.72rem', fontWeight: '800', color: '#15803D', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          EDIT VAULT THOUGHT
        </label>
        <textarea
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          rows={3}
          style={{
            width: '100%',
            minHeight: '70px',
            padding: '0.65rem 0.85rem',
            borderRadius: '8px',
            border: '1px solid #CBD5E1',
            fontSize: '0.92rem',
            fontWeight: '600',
            fontFamily: 'inherit',
            resize: 'vertical',
            boxSizing: 'border-box'
          }}
          autoFocus
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button
            type="button"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              color: '#475569',
              borderRadius: '8px',
              padding: '0.4rem 0.85rem',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
            onClick={() => setIsEditing(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            style={{
              backgroundColor: '#16A34A',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '0.4rem 1rem',
              fontSize: '0.82rem',
              fontWeight: '800',
              cursor: 'pointer'
            }}
            onClick={() => {
              if (editValue.trim()) {
                onEditItem(editValue.trim());
                setIsEditing(false);
              }
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        backgroundColor: item.completed ? '#F1F5F9' : '#F8FAFC',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '0.75rem 0.85rem',
        opacity: item.completed ? 0.65 : 1
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1 }}>
        <input
          type="checkbox"
          checked={!!item.completed}
          onChange={onToggleComplete}
          style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#16A34A' }}
        />

        <span
          style={{
            fontSize: '0.92rem',
            fontWeight: '600',
            color: item.completed ? '#64748B' : '#1E293B',
            textDecoration: item.completed ? 'line-through' : 'none',
            flex: 1,
            wordBreak: 'break-word'
          }}
        >
          {item.note || item.text || item.reason || 'Distracting thought'}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        <button
          type="button"
          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px', fontSize: '0.78rem', fontWeight: '700' }}
          onClick={() => setIsEditing(true)}
        >
          Edit
        </button>

        <button
          type="button"
          style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
          onClick={onDeleteItem}
          title="Remove thought"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
