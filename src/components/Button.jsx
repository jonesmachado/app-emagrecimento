export default function Button({ children, onClick, disabled, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...styles.button, opacity: disabled ? 0.6 : 1 }}
    >
      {children}
    </button>
  )
}

const styles = {
  button: {
    padding: '12px',
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: '#4f46e5',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    width: '100%',
  },
}
