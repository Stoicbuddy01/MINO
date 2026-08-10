import { motion } from 'framer-motion';

export function RouteLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="flex flex-col items-center gap-4"
      >
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </motion.div>
    </div>
  );
}

export default RouteLoader;
