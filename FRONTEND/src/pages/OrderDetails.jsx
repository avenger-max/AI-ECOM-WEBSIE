import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, MapPin, CreditCard, Clock, CheckCircle, TruckIcon, ArrowLeft } from 'lucide-react';
import orderService from '../services/orderService';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderById(id);
      setOrder(data.order);
    } catch (error) {
      toast.error('Failed to load order details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusSteps = () => {
    const steps = [
      { label: 'Pending', status: 'pending', icon: Clock },
      { label: 'Processing', status: 'processing', icon: Package },
      { label: 'Shipped', status: 'shipped', icon: TruckIcon },
      { label: 'Delivered', status: 'delivered', icon: CheckCircle },
    ];

    const statusOrder = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(order?.orderStatus);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      current: index === currentIndex,
    }));
  };

  if (loading) {
    return <Loader />;
  }

  if (!order) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Order not found</h2>
        <Link to="/orders" className="text-primary-600 hover:text-primary-700">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        <Link
          to="/orders"
          className="flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Orders
        </Link>

        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">
            Order #{order._id?.slice(-8).toUpperCase()}
          </h1>
          <p className="text-gray-600">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {/* Order Status Timeline */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold mb-6">Order Status</h2>
          <div className="flex justify-between items-center">
            {getStatusSteps().map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.status} className="flex-1 flex flex-col items-center relative">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                      step.completed
                        ? 'bg-green-500 text-white'
                        : step.current
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      step.completed || step.current ? 'text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </p>
                  {index < getStatusSteps().length - 1 && (
                    <div
                      className={`absolute top-6 left-1/2 w-full h-0.5 ${
                        step.completed ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                      style={{ zIndex: -1 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.orderItems?.map((item, index) => (
                  <div key={index} className="flex gap-4 pb-4 border-b last:border-b-0">
                    <img
                      src={item.image || 'https://via.placeholder.com/80'}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/products/${item.product}`}
                        className="font-semibold hover:text-primary-600"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-gray-600 mt-1">
                        Quantity: {item.quantity}
                      </p>
                      <p className="text-lg font-bold text-primary-600 mt-2">
                        ₹{item.price?.toLocaleString('en-IN')} each
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="h-6 w-6 text-primary-600" />
                <h2 className="text-xl font-bold">Shipping Address</h2>
              </div>
              <div className="text-gray-700">
                <p className="font-semibold">{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.address}</p>
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                  {order.shippingAddress?.zipCode}
                </p>
                <p>{order.shippingAddress?.country}</p>
                <p className="mt-2">Phone: {order.shippingAddress?.phone}</p>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="h-6 w-6 text-primary-600" />
                <h2 className="text-xl font-bold">Payment Information</h2>
              </div>
              <div className="space-y-2">
                <p className="text-gray-700">
                  <span className="font-semibold">Method:</span>{' '}
                  {order.paymentMethod === 'card'
                    ? 'Credit/Debit Card'
                    : order.paymentMethod === 'paypal'
                    ? 'PayPal'
                    : 'Cash on Delivery'}
                </p>
                <p className="text-gray-700">
                  <span className="font-semibold">Status:</span>{' '}
                  <span
                    className={
                      order.isPaid ? 'text-green-600' : 'text-yellow-600'
                    }
                  >
                    {order.isPaid ? 'Paid' : 'Pending'}
                  </span>
                </p>
                {order.paidAt && (
                  <p className="text-sm text-gray-600">
                    Paid on {new Date(order.paidAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Items Price</span>
                  <span>₹{order.itemsPrice?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>
                    {order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice?.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>₹{order.taxPrice?.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-2xl font-bold">
                  <span>Total</span>
                  <span className="text-primary-600">₹{order.totalPrice?.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {order.orderStatus === 'delivered' && (
                <button className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 mt-6">
                  Write a Review
                </button>
              )}

              {order.orderStatus === 'pending' && (
                <button className="w-full border border-red-600 text-red-600 px-6 py-3 rounded-lg font-semibold hover:bg-red-50 mt-6">
                  Cancel Order
                </button>
              )}

              <div className="mt-6 space-y-2 text-sm text-gray-600">
                <p className="font-semibold">Need help?</p>
                <a href="#" className="block hover:text-primary-600">
                  Contact Support
                </a>
                <a href="#" className="block hover:text-primary-600">
                  Track Shipment
                </a>
                <a href="#" className="block hover:text-primary-600">
                  Return Policy
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
