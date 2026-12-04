function InfoItem({
  icon,
  label,
  value,
  className = '',
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-0.5 ${className}`}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      <p className="text-sm font-medium text-foreground pl-6  break-words whitespace-pre-wrap">
        {value}
      </p>
    </div>
  );
}
export default InfoItem;
