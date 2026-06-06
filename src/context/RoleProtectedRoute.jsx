import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router";
import { AuthContext } from "../context/AuthContext";
import { supabase } from "../supabase/supabaseClient";

const RoleProtectedRoute = ({ children, roleRequired }) => {
  const { user, loading } = useContext(AuthContext);
  const [role, setRole] = useState(null);
  const [roleLoading, setRoleLoading] = useState(true);

  useEffect(() => {
    const getRole = async () => {
      if (!user) return;

      const { data } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .maybeSingle()

      setRole(data?.role);
      setRoleLoading(false);
    };

    getRole();
  }, [user]);


  if (loading) return <h2>Loading...</h2>;
  if (!user) return <Navigate to="/login" />;
  if (roleLoading) return <h2>Loading...</h2>;

  return role === roleRequired
    ? children
    : <Navigate to="/dashboard" />;
};

export default RoleProtectedRoute;