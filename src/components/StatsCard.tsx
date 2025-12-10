interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  description?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon, 
  color, 
  description 
}) => {
  // 根据颜色获取对应的背景和文字颜色
  const getColorClasses = () => {
    switch (color) {
      case 'blue':
        return 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
      case 'green':
        return 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400';
      case 'red':
        return 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400';
      case 'purple':
        return 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400';
      case 'amber':
        return 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400';
      case 'indigo':
        return 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400';
      default:
        return 'bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400';
    }
  };

  // 获取图标背景颜色
  const getIconBgClass = () => {
    switch (color) {
      case 'blue':
        return 'bg-blue-100 dark:bg-blue-800';
      case 'green':
        return 'bg-green-100 dark:bg-green-800';
      case 'red':
        return 'bg-red-100 dark:bg-red-800';
      case 'purple':
        return 'bg-purple-100 dark:bg-purple-800';
      case 'amber':
        return 'bg-amber-100 dark:bg-amber-800';
      case 'indigo':
        return 'bg-indigo-100 dark:bg-indigo-800';
      default:
        return 'bg-gray-100 dark:bg-gray-600';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 transition-all duration-300 hover:shadow-lg hover:transform hover:translate-y-[-2px]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${getIconBgClass()}`}>
          <i className={`fa-solid ${icon} text-lg ${getColorClasses().split(' ')[1]}`}></i>
        </div>
      </div>
      <div className="mt-4 flex items-center text-xs">
        <span className={`flex items-center ${getColorClasses()}`}>
          <i className="fa-solid fa-arrow-up mr-1"></i>
          12%
        </span>
        <span className="ml-2 text-gray-500 dark:text-gray-400">
          相比上月
        </span>
      </div>
    </div>
  );
};