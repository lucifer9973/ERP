interface DetailItemProps {
  label: string;
  value: React.ReactNode;
  colSpan?: boolean;
}
export const DetailItem: React.FC<DetailItemProps> = ({ label, value, colSpan = false }) => {
  return (
    <div className={`border-l-2 pl-2 border-gray-400 ${colSpan ? 'col-span-2' : ''}`}>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-sm font-semibold text-gray-900  break-words whitespace-pre-wrap">
        {value}
      </div>
    </div>
  );
};

{
  /* <tr>
  <td className="font-medium py-1 align-top">Action :</td>
  <td className="py-1 text-sm text-gray-700 break-words max-w-xs whitespace-pre-wrap">
    {visit.action_taken || "Pending"}
  </td>
</tr>; */
}
