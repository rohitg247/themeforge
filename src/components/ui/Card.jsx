const Card = ({ children, className = "", ...props }) => {
  // Hover effect is NOW ALWAYS applied (not conditional)
  const hoverClass = "hover:shadow-lg transition-shadow duration-200";

  return (
    <div
      className={`bg-white rounded-xl border border-gray-100 p-6 touchPanel:p-8 shadow-lg ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "", ...props }) => (
  <div className={`mb-2 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = "", ...props }) => (
  <h3
    className={`text-lg font-semibold text-heading ${className}`}
    {...props}
  >
    {children}
  </h3>
);

export const CardContent = ({ children, className = "", ...props }) => (
  <div className={className} {...props}>
    {children}
  </div>
);

export default Card;
