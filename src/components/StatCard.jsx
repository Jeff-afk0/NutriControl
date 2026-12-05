
export default function StatCard({
  titulo,
  valor,
  icon: Icon
}) {
  return (
    <div className="stat-card">

      <div className="stat-icon">
        {Icon && <Icon size={26} />}
      </div>

      <div>
        <p>{titulo}</p>
        <h2>{valor}</h2>
      </div>

    </div>
  )
}
